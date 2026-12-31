import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { standIn } from "../scripts/demo/stand-in.js";

/** What the stand-in replaces, to put back after each test. */
const replaced = [
		[XMLHttpRequest.prototype, "open"],
		[Node.prototype, "appendChild"],
		[Node.prototype, "insertBefore"],
		[window, "fetch"],
		[window, "open"],
		[window, "scrollTo"],
	] as const,
	originals = replaced.map(([owner, name]) => Object.getOwnPropertyDescriptor(owner, name));

let answered: Blob[] = [];

/** What the stand-in answers the action API with. */
async function ask(query: string): Promise<unknown> {
	new XMLHttpRequest().open("GET", `/w/api.php?${query}`);

	return JSON.parse((await answered.at(-1)?.text()) ?? "null");
}

beforeEach(() => {
	answered = [];
	XMLHttpRequest.prototype.open = vi.fn<XMLHttpRequest["open"]>();
	vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
		if (blob instanceof Blob) {
			answered.push(blob);
		}

		return "blob:answer";
	});
	standIn({
		scripts: { "/w/load.php?modules=a": "assets/a.js" },
		pages: [{ title: "Main Page" }, { title: "Getting started" }],
		answers: [
			["?list=allusers&auprefix=Kim&aulimit=10", { query: { allusers: [{ name: "Kim" }] } }],
			["?list=allusers&auprefix=Kit&aulimit=10", { query: { allusers: [{ name: "Kit" }] } }],
			["?prop=revisions&titles=A&maxage=5", { query: { pages: { 1: { title: "A" } } } }],
		],
	});
});

afterEach(() => {
	vi.restoreAllMocks();
	for (const [index, [owner, name]] of replaced.entries()) {
		Object.defineProperty(owner, name, originals[index] ?? {});
	}
});

describe("standIn", () => {
	it("answers part of a name with every name that starts that way", async () => {
		expect(await ask("list=allusers&auprefix=ki&aulimit=5")).toEqual({
			query: { allusers: [{ name: "Kim" }, { name: "Kit" }] },
		});
		expect(await ask("list=allusers&auprefix=kit")).toEqual({
			query: { allusers: [{ name: "Kit" }] },
		});
	});

	it("has nothing for a query that was not recorded", async () => {
		expect(await ask("list=allusers&auprefix=x")).toEqual({});
		expect(await ask("prop=revisions&titles=B")).toEqual({});
	});

	it("ignores parameters that leave the answer the same", async () => {
		expect(await ask("titles=A&prop=revisions&maxage=9")).toEqual({
			query: { pages: { 1: { title: "A" } } },
		});
	});

	it("searches the recorded page titles", async () => {
		const response = await window.fetch("/w/rest.php/v1/search/title?q=GET");

		expect(await response.json()).toEqual({ pages: [{ title: "Getting started" }] });
	});

	it("scrolls to a section without leaving that to the browser", () => {
		const scrollTo = vi.fn<(options: ScrollToOptions) => void>();

		Object.assign(window, { scrollTo });
		document.body.innerHTML = `<a href="#Geometry">Geometry</a><h2 id="Geometry"></h2>`;

		const click = new MouseEvent("click", { bubbles: true, cancelable: true });

		document.querySelector("a")?.dispatchEvent(click);

		expect(click.defaultPrevented).toBe(true);
		expect(scrollTo).toHaveBeenCalledOnce();
		expect(document.activeElement?.id).toBe("Geometry");
	});

	it("swaps ResourceLoader's scripts for the recorded files", () => {
		const script = document.createElement("script");

		script.src = "/w/load.php?modules=a";
		// oxlint-disable-next-line unicorn/prefer-dom-node-append -- the method ResourceLoader uses
		document.createDocumentFragment().appendChild(script);

		expect(script.getAttribute("src")).toBe("assets/a.js");
	});
});
