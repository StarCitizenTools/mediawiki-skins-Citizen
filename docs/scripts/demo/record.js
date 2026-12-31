/**
 * Records a page of a throwaway wiki running this checkout's Citizen, as static
 * files the homepage can show in a frame. The page is the skin's own HTML,
 * styles and scripts, so the demo cannot drift from the skin.
 *
 * Needs mwenv (https://github.com/ProfessionalWiki/mwenv) and Docker.
 */

import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";
import { ASSET_DIR, assetName, cssUrls, PUBLIC_ORIGIN, rewriteCss, rewriteHtml } from "./lib.js";
import {
	BUTTONS,
	CLASS_PREFIXES,
	DESKTOP_WIDTH,
	DEVICES,
	FADED,
	FRAME_HEIGHT,
	HUE_VARIABLE,
	PALETTE,
	POSITIONS,
	SCRIPTS_MODULE,
	THEME_OPTION,
} from "./parts.js";
import { standIn } from "./stand-in.js";
import { ARTICLE, EDITS, LOOKUPS, USERS } from "./wiki.js";

const HERE = import.meta.dirname,
	REPO = resolve(HERE, "../../.."),
	OUT = resolve(HERE, "../../src/public/demo"),
	MW_VERSION = "REL1_47",
	WIKI_ROOT = "/var/www/html/w",
	WIKI_DEMO = `${WIKI_ROOT}/skins/Citizen/docs/scripts/demo`,
	VIEWPORTS = DEVICES.map(({ width }) => ({ width, height: FRAME_HEIGHT })),
	/** Each button the demo offers, and something only its open panel shows. */
	PANELS = [
		{ button: BUTTONS.prefs, shows: "text=Performance mode" },
		{ button: `button[title^="Share"]`, shows: "#citizen-share-link" },
		{ button: BUTTONS.palette, shows: PALETTE.input },
		{ button: BUTTONS.column, shows: "text=Recent changes" },
		{ button: `button[title^="More actions"]`, shows: "text=Page information" },
		{ button: `button[title^="Personal menu"]`, shows: "text=Log in" },
	];

/**
 * @param {string[]} args
 * @param {string} [input]
 * @returns {string}
 */
function mwenv(args, input) {
	return execFileSync("mwenv", args, {
		cwd: REPO,
		encoding: "utf8",
		input,
		stdio: [input === undefined ? "ignore" : "pipe", "pipe", "inherit"],
	});
}

/** @returns {string} The wiki's origin. */
function startWiki() {
	const { url } = JSON.parse(mwenv(["start", "--mw", MW_VERSION, "--db", "sqlite", "--json"]));

	mwenv(
		["run", "--", "tee", "-a", `${WIKI_ROOT}/LocalSettings.php`],
		`\nrequire '${WIKI_DEMO}/LocalSettings.php';\n`,
	);

	const run = (args, input) =>
		mwenv(["run", "--", "php", `${WIKI_ROOT}/maintenance/run.php`, ...args], input);

	for (const user of USERS) {
		run(["createAndPromote", user, randomUUID()]);
	}

	run(["importImages", "--extensions=svg", "--user=Robin", `${WIKI_DEMO}/files`]);

	for (const { title, user, summary, text } of EDITS) {
		run(["edit", `--user=${user}`, `--summary=${summary}`, title], text);
	}

	return new URL(url).origin;
}

/** The requests each page still waits for. @type {WeakMap<object, Set<object>>} */
const inFlight = new WeakMap();

/** @param {import("playwright").BrowserContext} context */
async function newPage(context) {
	const page = await context.newPage(),
		requests = new Set();

	inFlight.set(page, requests);
	page.on("request", (request) => request.url().startsWith("http") && requests.add(request));
	page.on("requestfinished", (request) => requests.delete(request));
	page.on("requestfailed", (request) => requests.delete(request));

	return page;
}

/**
 * Waits until the page has asked for nothing for a while. Playwright's own
 * "networkidle" only does that once, after the page loads.
 *
 * @param {import("playwright").Page} page
 */
async function settle(page) {
	const deadline = Date.now() + 30_000;

	for (let quiet = 0; quiet < 5; quiet = inFlight.get(page).size === 0 ? quiet + 1 : 0) {
		if (Date.now() > deadline) {
			const [request] = inFlight.get(page);

			throw new Error(`No answer to ${request?.url()}`);
		}

		await page.waitForTimeout(100);
	}
}

/**
 * Opens every panel in turn, so that whatever each one loads on demand is loaded.
 *
 * @param {import("playwright").Page} page
 */
async function openPanels(page) {
	for (const { button, shows } of PANELS) {
		await page.locator(`${button} >> visible=true`).first().click();
		await page.locator(`${shows} >> visible=true`).first().waitFor();
		await settle(page);
		await page.keyboard.press("Escape");
		await page.locator(`${shows} >> visible=true`).first().waitFor({ state: "hidden" });
	}
}

/**
 * Types into the command palette and waits for it to list something.
 *
 * @param {import("playwright").Page} page
 * @param {string} query
 */
async function lookUp(page, query) {
	await page.locator(BUTTONS.palette).click();
	await page.locator(PALETTE.input).fill(query);
	await page
		.locator(PALETTE.option)
		.first()
		.waitFor()
		.catch(() => {
			throw new Error(`The command palette finds nothing for ${query}`);
		});
	await settle(page);
}

/**
 * @param {import("playwright").Browser} browser
 * @param {string} origin
 * @param {string} folder Where to write the recording.
 */
async function record(browser, origin, folder) {
	const url = `${origin}/wiki/${encodeURIComponent(ARTICLE.replaceAll(" ", "_"))}`,
		bodies = new Map(),
		names = new Map(),
		answers = new Map(),
		pages = [];

	/** @param {import("playwright").APIResponse|import("playwright").Response} response */
	async function keep(response) {
		const type = response.headers()["content-type"] ?? "";

		if (!response.ok()) {
			throw new Error(`${response.status()} for ${response.url()}`);
		}

		bodies.set(response.url(), { body: await response.body(), type });
	}

	/**
	 * Keeps everything the page loads at one screen size.
	 *
	 * @param {{ width: number, height: number }} viewport
	 * @param {string[]} queries What to look up in the command palette.
	 * @returns {Promise<string>} The page's HTML.
	 */
	async function visit(viewport, queries) {
		const context = await browser.newContext({ viewport }),
			page = await newPage(context),
			pending = [],
			/** Its failure must wait for the end of the run, which removes the wiki. */
			later = (promise) => {
				promise.catch(() => {});
				pending.push(promise);
			};

		page.on("response", (response) => {
			const isAsset = ["script", "stylesheet", "image", "font"].includes(
				response.request().resourceType(),
			);

			if (new URL(response.url()).pathname.endsWith("/api.php")) {
				later(
					response
						.json()
						.then((body) => answers.set(new URL(response.url()).search, body)),
				);
			}

			if (isAsset && response.url().startsWith(origin)) {
				later(keep(response));
			}
		});

		const response = await page.goto(url, { waitUntil: "networkidle" }),
			html = (await response?.text()) ?? "";

		if (!html.includes("modules=site.styles")) {
			throw new Error("The wiki does not load its own MediaWiki:Citizen.css");
		}

		await openPanels(page);

		for (const query of queries) {
			await lookUp(page, query);

			if (query.startsWith("/cat:")) {
				// Steps inside, for the pages of the category.
				await page.keyboard.press("Enter");
				await settle(page);
			}

			await page.locator(PALETTE.backdrop).click({ position: { x: 1, y: 1 } });
			await page.locator(PALETTE.input).waitFor({ state: "detached" });
		}

		await Promise.all(pending);

		await context.close();

		return html;
	}

	// ResourceLoader changes the version in its URLs once it has built a module for
	// the first time. This round only makes it do that.
	await Promise.all(VIEWPORTS.map((viewport) => visit(viewport, [])));
	bodies.clear();

	const [html] = await Promise.all(VIEWPORTS.map((viewport) => visit(viewport, LOOKUPS)));

	const { request } = await browser.newContext(),
		titles = new Set(EDITS.map(({ title }) => title).filter((one) => !one.includes(":")));

	for (const title of titles) {
		const search = await request.get(`${origin}/w/rest.php/v1/search/title`, {
			params: { q: title, limit: 1 },
		});

		pages.push(...(await search.json()).pages);
	}

	// A stylesheet names files the page has not needed yet, such as the icons
	// of another theme.
	for (const [base, { body, type }] of bodies) {
		for (const file of type.includes("css") ? cssUrls(body.toString(), base) : []) {
			if (file.startsWith(origin) && !bodies.has(file)) {
				await keep(await request.get(file));
			}
		}
	}

	mkdirSync(join(folder, ASSET_DIR));

	// Stylesheets last, because their content depends on the other files' names.
	const files = [...bodies].toSorted(
		([, a], [, b]) => Number(a.type.includes("css")) - Number(b.type.includes("css")),
	);

	for (const [file, { body, type }] of files) {
		const content = type.includes("css")
			? Buffer.from(rewriteCss(body.toString(), file, names))
			: body;

		names.set(file, assetName(content, type));
		writeFileSync(join(folder, ASSET_DIR, names.get(file)), content);
	}

	const scripts = Object.fromEntries(
		[...names]
			.filter(([, name]) => name.endsWith(".js"))
			.map(([file, name]) => [file.slice(origin.length), `${ASSET_DIR}/${name}`]),
	);
	let recording = JSON.stringify({ scripts, pages, answers: [...answers] });

	for (const [file, name] of names) {
		recording = recording.replaceAll(`"${file}"`, `"${ASSET_DIR}/${name}"`);
	}

	recording = recording.replaceAll(origin, PUBLIC_ORIGIN);
	recording = recording.replaceAll("<", String.raw`\u003c`);

	writeFileSync(
		join(folder, "index.html"),
		rewriteHtml(html, url, names, `(${standIn.toString()})(${recording})`),
	);
}

/**
 * Whether what the homepage changes on the page still has an effect. A class or
 * variable the skin no longer knows can be set without any error.
 *
 * @param {import("playwright").Page} page
 * @returns {Promise<string[]>} What has none.
 */
async function idleControls(page) {
	const layout = page.viewportSize().width < DESKTOP_WIDTH ? "mobile" : "desktop";

	await page.waitForFunction((name) => mw.loader.getState(name) === "ready", SCRIPTS_MODULE);
	await page.addStyleTag({ content: "*{transition:none!important}" });

	return page.evaluate(
		({ theme, place, places, hue }) => {
			const root = document.documentElement,
				swap = (prefix, all) => (one) => {
					root.classList.remove(...all.map((other) => prefix + other));
					root.classList.add(prefix + one);
				},
				controls = [
					[place, places, swap(place, places)],
					[theme, ["day", "night"], swap(theme, ["os", "day", "night"])],
					[
						hue,
						[20, 200],
						(one) => {
							root.style.setProperty(hue, one);
						},
					],
				];

			return controls
				.filter(([, choices, choose]) => {
					const results = choices.map((choice) => {
						choose(choice);

						return JSON.stringify([
							document.querySelector(".citizen-header").getBoundingClientRect(),
							getComputedStyle(document.body).backgroundColor,
						]);
					});

					return new Set(results).size < choices.length;
				})
				.map(([name]) => name);
		},
		{
			theme: CLASS_PREFIXES.theme,
			place: CLASS_PREFIXES[layout],
			places: POSITIONS[layout],
			hue: HUE_VARIABLE,
		},
	);
}

/**
 * Opens the recording without the wiki and fails on anything it lacks.
 *
 * @param {import("playwright").Browser} browser
 * @param {string} folder
 */
async function verify(browser, folder) {
	const types = {
			".html": "text/html",
			".js": "text/javascript",
			".css": "text/css",
			".svg": "image/svg+xml",
		},
		faults = new Set(),
		note = (error) => faults.add(error.message.split("\n")[0]),
		server = createServer((request, response) => {
			const { pathname } = new URL(request.url ?? "/", "http://localhost");

			try {
				const body = readFileSync(join(folder, pathname.replace(/^\/docs\/demo\//, "")));

				response.setHeader(
					"Content-Type",
					types[extname(pathname)] ?? "application/octet-stream",
				);
				response.end(body);
			} catch {
				response.writeHead(404).end();
			}
		});

	await new Promise((done) => server.listen(0, "127.0.0.1", done));

	try {
		// A path below the root, because older docs versions live in one.
		const url = `http://127.0.0.1:${server.address().port}/docs/demo/index.html`;

		await Promise.all(
			VIEWPORTS.map(async (viewport) => {
				const context = await browser.newContext({ viewport }),
					page = await newPage(context);

				page.on("pageerror", (error) => faults.add(error.message));
				page.on("console", (message) => {
					if (message.type() === "error") {
						faults.add(`${message.text()} ${message.location().url}`);
					}
				});
				page.on("request", (request) => {
					const { origin, protocol } = new URL(request.url());

					if (origin !== new URL(url).origin && protocol !== "data:") {
						faults.add(`Request outside the recording: ${request.url()}`);
					}
				});

				page.setDefaultTimeout(10_000);
				await page.goto(url, { waitUntil: "networkidle" });
				// A panel that stays shut is a symptom; the missing file is already listed.
				await openPanels(page).catch(note);

				// Reloading as well, as a returning visitor whose browser keeps what it can.
				for (const query of new Set([
					"cyl",
					"/",
					"/cat:",
					...LOOKUPS.map((one) => one.slice(0, 7)),
				])) {
					await page.reload({ waitUntil: "networkidle" });
					await lookUp(page, query).catch(note);
				}

				await page.reload({ waitUntil: "networkidle" });
				await openPanels(page).catch(note);

				for (const selector of [THEME_OPTION, ...Object.values(FADED).flat()]) {
					if ((await page.locator(selector).count()) === 0) {
						faults.add(`The skin no longer has ${selector}, which parts.js names`);
					}
				}

				for (const name of await idleControls(page)) {
					faults.add(`The skin no longer reacts to ${name}, which parts.js names`);
				}

				await context.close();
			}),
		);
	} finally {
		server.close();
	}

	if (faults.size > 0) {
		throw new Error(`The recording is incomplete:\n  ${[...faults].join("\n  ")}`);
	}
}

async function main() {
	// The run ends by destroying the wiki, so it must be one this script created.
	if (JSON.parse(mwenv(["status", "--json"])).state !== "absent") {
		throw new Error("This worktree already has an mwenv wiki. Run `mwenv destroy` first.");
	}

	const browser = await chromium.launch(),
		folder = mkdtempSync(join(tmpdir(), "citizen-demo-"));

	try {
		const origin = startWiki();

		await record(browser, origin, folder);
		mwenv(["stop"]);
		await verify(browser, folder);
		// Only now, so that a failed run leaves the last good recording in place.
		rmSync(OUT, { recursive: true, force: true });
		cpSync(folder, OUT, { recursive: true });
		console.log(`Recorded the demo to ${OUT}`);
	} finally {
		rmSync(folder, { recursive: true, force: true });
		await browser.close();
		mwenv(["destroy"]);
	}
}

if (import.meta.main) {
	await main();
}
