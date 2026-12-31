<template>
	<input
		v-model.number="hue"
		class="hue"
		type="range"
		min="0"
		max="360"
		aria-label="Hue"
		@pointerdown="hueBefore = hue"
		@pointercancel="unpaint"
		@input="paint"
	/>

	<section class="demo home-width">
		<p class="lead">
			<strong>One color sets the whole palette.</strong> Drag to pick a hue, and the links,
			buttons and backgrounds all follow, in light and dark.
		</p>

		<div class="setting">
			<p>
				<span>MediaWiki:Citizen.css</span>
				<code>:root { --color-primary-oklch__h: <b>{{ hue }}</b>; }</code>
			</p>
			<HomeSegments
				label="Theme"
				:options="THEMES"
				:selected="isDark ? 'dark' : 'light'"
				@select="pickTheme"
			/>
		</div>

		<template v-if="data.hasDemo">
			<div class="setting">
				<p>
					<span>LocalSettings.php</span>
					<code>{{ positionSetting }} = '<b>{{ position }}</b>';</code>
				</p>
				<HomeSegments
					label="Header position"
					:options="positions"
					:selected="position"
					@select="movePosition"
				/>
			</div>

			<div class="parts">
				<div class="parts__list" role="group" aria-label="Parts of the page">
					<button
						v-for="one in PARTS"
						:key="one.id"
						type="button"
						:aria-pressed="one.id === part.id"
						@click="show(one)"
					>
						{{ one.label }}
					</button>
				</div>
				<HomeSegments
					v-if="devices.length > 1"
					label="Screen size"
					:options="devices"
					:selected="device.id"
					@select="pickDevice"
				/>
			</div>

			<div ref="stage" class="stage">
				<iframe
					ref="frame"
					title="A sample wiki page running Citizen"
					:src="withBase('/demo/index.html')"
					:style="{
						width: device === devices[0] ? '100%' : `${device.width}px`,
						height: `${FRAME_HEIGHT}px`,
					}"
					@load="connect"
				></iframe>
			</div>

			<div class="caption">
				<p>{{ part.text }}</p>
				<button type="button" class="play" @click="player ? stop() : play()">
					{{ player ? "Stop" : "Play demo" }}
				</button>
				<a :href="withBase(part.href)">{{ part.link }}</a>
			</div>
		</template>
		<p v-else-if="isDev" class="missing">
			The live demo hasn't been recorded in this checkout. Run
			<code>npm run docs:demo</code> in <code>docs/</code> to make it.
		</p>
	</section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import { useData, withBase } from "vitepress";
import { data } from "../../data/home.data.ts";
import {
	closePanels,
	type DeviceId,
	devicesFor,
	openPanel,
	type Panel,
	playPalette,
	setTheme,
	swapClass,
	whenReady,
} from "../../utils/demo.ts";
import {
	CLASS_PREFIXES,
	DESKTOP_WIDTH,
	FRAME_HEIGHT,
	HUE_VARIABLE,
	partStyles,
	POSITIONS,
} from "../../../../scripts/demo/parts.js";
import HomeSegments from "./HomeSegments.vue";

const isDev = import.meta.env.DEV;

interface Part {
	id: string;
	label: string;
	text: string;
	link: string;
	href: string;
	panel?: Panel;
	query?: string;
}

const THEMES: { id: "light" | "dark"; label: string }[] = [
		{ id: "light", label: "Light" },
		{ id: "dark", label: "Dark" },
	],
	PARTS: Part[] = [
		{
			id: "full",
			label: "Full page",
			text: "The article is made up, but everything around it is the real skin. Try the search, the menus and the preferences.",
			link: "Read the introduction",
			href: "/guide/introduction",
		},
		{
			id: "column",
			label: "Site column",
			text: "Your main menu, with icons and up to three levels. It starts closed, and on wide screens it can stay open beside the page.",
			link: "About the site column",
			href: "/features/site-column",
			panel: "column",
		},
		{
			id: "tools",
			label: "Page tools",
			text: "Share, history, edit and more, in one row. On phones they move down to where your thumb is.",
			link: "About sharing",
			href: "/features/share",
		},
		{
			id: "toc",
			label: "Page column",
			text: "The table of contents sits beside the article. You can add panels of your own.",
			link: "About the page column",
			href: "/features/page-column",
		},
		{
			id: "palette",
			label: "Command palette",
			text: "Press / to find a page, or browse categories, users, files and page history, all without opening a menu.",
			link: "About the command palette",
			href: "/features/command-palette",
			panel: "palette",
			query: "/",
		},
		{
			id: "prefs",
			label: "Preferences",
			text: "Readers pick a theme, text size and page width. Your wiki can add its own options.",
			link: "About preferences",
			href: "/features/preferences",
			panel: "prefs",
		},
	],
	{ isDark } = useData(),
	frame = ref<HTMLIFrameElement>(),
	stage = ref<HTMLElement>(),
	hue = ref(262),
	part = ref(PARTS[0]),
	space = ref(1152),
	deviceId = ref<DeviceId>(),
	header = reactive({ desktop: "left", mobile: "bottom" }),
	player = ref<AbortController>(),
	devices = computed(() => devicesFor(space.value)),
	device = computed(
		() => devices.value.find(({ id }) => id === deviceId.value) ?? devices.value[0],
	),
	layout = computed(() => (device.value.id === "desktop" ? "desktop" : "mobile")),
	position = computed(() => header[layout.value]),
	positions = computed(() =>
		POSITIONS[layout.value].map((id: string) => ({
			id,
			label: id[0].toUpperCase() + id.slice(1),
		})),
	),
	positionSetting = computed(() =>
		layout.value === "desktop" ? "$wgCitizenHeaderPosition" : "$wgCitizenHeaderPositionMobile",
	);

/** The page in the frame. Not its window, which stays the same for the next page. */
let page: Document | undefined,
	/** Whether the skin's scripts run, without which no button does anything. */
	isReady = false,
	/** The visitor asked for the demo before it was ready. */
	isPlayWanted = false,
	/** Playing by itself is for a visitor who hasn't touched anything yet. */
	touched = false,
	opening: AbortController | undefined,
	hueBefore = hue.value;

const observers: { disconnect: () => void }[] = [];

function apply() {
	if (!page) {
		return;
	}

	const root = page.documentElement;

	setTheme(page, isDark.value);
	swapClass(root, CLASS_PREFIXES.desktop, header.desktop, POSITIONS.desktop);
	swapClass(root, CLASS_PREFIXES.mobile, header.mobile, POSITIONS.mobile);
	root.dataset.demoPart = part.value.id;
	root.style.setProperty(HUE_VARIABLE, String(hue.value));
}

function paint() {
	stop();
	document.documentElement.style.setProperty(HUE_VARIABLE, String(hue.value));
	apply();
}

/** The browser made a swipe that began on the slider scroll the page instead. */
function unpaint() {
	hue.value = hueBefore;
	paint();
}

function pickTheme(id: "light" | "dark") {
	stop();
	isDark.value = id === "dark";
}

function movePosition(id: string) {
	stop();
	header[layout.value] = id;
}

function pickDevice(id: DeviceId) {
	stop();
	deviceId.value = id;
}

function stop() {
	const wasPlaying = player.value !== undefined;

	touched = true;
	isPlayWanted = false;
	opening?.abort();
	player.value?.abort();
	player.value = undefined;

	if (wasPlaying && page?.defaultView) {
		closePanels(page.defaultView);
	}
}

/** The visitor took over, so whatever is open stays open for them. */
function yieldTo(event: Event) {
	if (event.isTrusted) {
		touched = true;
		isPlayWanted = false;
		opening?.abort();
		player.value?.abort();
		player.value = undefined;
	}
}

async function show(next: Part) {
	stop();
	part.value = next;

	if (page?.defaultView) {
		closePanels(page.defaultView);
		page.defaultView.scrollTo(0, 0);
		await openPart();
	}
}

/** Opens what the chosen part is about, once the page is ready for it. */
async function openPart() {
	const { panel, query } = part.value,
		win = page?.defaultView;

	if (!win || !isReady || !panel) {
		return;
	}

	const { signal } = (opening = new AbortController());

	try {
		await openPanel(win, panel, query, signal);
	} catch (error) {
		if (!signal.aborted) {
			throw error;
		}
	}
}

async function play() {
	stop();

	const win = page?.defaultView;

	if (!win || !isReady) {
		isPlayWanted = true;
		return;
	}

	const current = new AbortController();

	part.value = PARTS[0];
	player.value = current;
	closePanels(win);
	win.scrollTo(0, 0);
	await playPalette(win, current.signal);

	if (player.value === current) {
		player.value = undefined;
	}
}

async function connect() {
	const loaded = frame.value?.contentDocument,
		win = loaded?.defaultView;

	if (!loaded || !win || loaded === page || win.location.href === "about:blank") {
		return;
	}

	isReady = false;

	// Something on the page led to one that isn't in the recording.
	if (!win.location.pathname.startsWith(withBase("/demo/"))) {
		page = undefined;
		part.value = PARTS[0];
		win.location.replace(withBase("/demo/index.html"));
		return;
	}

	page = loaded;

	const styles = loaded.createElement("style");

	styles.textContent = partStyles();
	loaded.head.append(styles);
	apply();
	win.addEventListener("pointerdown", yieldTo, true);
	win.addEventListener("keydown", yieldTo, true);
	letSwipesPass(loaded);

	// The page's own preferences can change the theme as well.
	const themes = new MutationObserver(() => {
		const { classList } = loaded.documentElement;

		if (classList.contains(`${CLASS_PREFIXES.theme}night`) !== isDark.value) {
			isDark.value = !isDark.value;
		}
	});

	themes.observe(loaded.documentElement, { attributeFilter: ["class"] });
	observers.push(themes);
	await whenReady(win);

	if (loaded !== page) {
		return;
	}

	isReady = true;
	// The skin closes its menus when it moves the header.
	win.matchMedia(`(max-width: ${DESKTOP_WIDTH - 0.02}px)`).addEventListener("change", () => {
		if (part.value.panel !== "palette") {
			setTimeout(openPart, 0);
		}
	});

	if (isPlayWanted) {
		await play();
	} else if (!document.activeElement?.matches("input:not([type=range]), textarea")) {
		await openPart();
	}

	playOnceSeen();
}

/**
 * On a phone the frame fills the screen, so a swipe down the homepage lands on
 * it. The page inside only scrolls once it has been tapped.
 */
function letSwipesPass(loaded: Document) {
	if (matchMedia("(pointer: coarse)").matches) {
		const { style } = loaded.documentElement;

		style.setProperty("overflow", "hidden", "important");
		loaded.addEventListener("click", ({ isTrusted }) => {
			if (isTrusted) {
				style.removeProperty("overflow");
			}
		});
	}
}

function playOnceSeen() {
	if (touched || !stage.value || matchMedia("(prefers-reduced-motion: reduce)").matches) {
		return;
	}

	const seen = new IntersectionObserver(
		async ([entry]) => {
			if (entry.isIntersecting && !touched) {
				await play();
			}
		},
		{ threshold: 0.6 },
	);

	seen.observe(stage.value);
	observers.push(seen);
}

watch([isDark, header, part], apply, { flush: "post" });

onMounted(async () => {
	const current = getComputedStyle(document.documentElement).getPropertyValue(HUE_VARIABLE);

	hue.value = Math.round(Number.parseFloat(current)) || hue.value;

	if (stage.value) {
		const size = new ResizeObserver(([entry]) => {
			space.value = entry.contentRect.width;
		});

		size.observe(stage.value);
		observers.push(size);
	}

	// The frame is in the served HTML, so it may have loaded before this ran.
	if (frame.value?.contentDocument?.readyState === "complete") {
		await connect();
	}
});

onBeforeUnmount(() => {
	player.value?.abort();
	opening?.abort();
	for (const observer of observers) {
		observer.disconnect();
	}
	document.documentElement.style.removeProperty(HUE_VARIABLE);
});
</script>

<style scoped lang="less">
.hue-thumb() {
	box-sizing: border-box;
	width: 20px;
	height: 96px;
	border: 4px solid #fff;
	border-radius: 10px;
	background: var(--vp-c-brand-3);
	box-shadow: 0 2px 12px rgb(0 0 0 / 35%);
}

.hue {
	display: block;
	width: 100%;
	height: 72px;
	margin: 0;
	appearance: none;
	background: linear-gradient(90deg in oklch longer hue, oklch(62% 0.13 0), oklch(62% 0.13 360));
	cursor: grab;

	// Inside, because the slider reaches both edges of the window. White and dark
	// together show on every hue.
	&:focus-visible {
		outline: 3px solid #fff;
		outline-offset: -3px;
		box-shadow: inset 0 0 0 5px #1b1b1f;
	}

	&::-webkit-slider-thumb {
		appearance: none;
		.hue-thumb();
	}

	&::-moz-range-thumb {
		.hue-thumb();
	}
}

.demo {
	display: flex;
	flex-direction: column;
	gap: 20px;
	padding-top: 40px;
}

.lead {
	max-width: 60ch;
}

.setting {
	display: flex;
	flex-wrap: wrap;
	align-items: end;
	justify-content: space-between;
	gap: 12px 24px;

	span {
		display: block;
		color: var(--vp-c-text-2);
		font-size: 14px;
	}

	code {
		font-family: var(--vp-font-family-mono);
		font-size: clamp(12px, 1.6vw, 18px);
	}

	b {
		color: var(--vp-c-brand-1);
	}
}

.parts {
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
	gap: 12px;
	margin-top: 8px;

	&__list {
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
	}

	&__list button {
		background: var(--vp-c-gray-3);

		&[aria-pressed="true"] {
			background: var(--vp-c-text-1);
			color: var(--vp-c-bg);
		}
	}
}

.parts__list button,
.play {
	min-height: 44px;
	padding: 0 16px;
	border-radius: 22px;
	font-size: 15px;
	font-weight: 600;
}

.stage {
	display: flex;
	justify-content: center;
}

iframe {
	max-width: 100%;
	outline: 1px solid var(--vp-c-divider);
	border: 0;
	border-radius: 12px;
	background: var(--vp-c-bg);
	transition: width 0.3s;
}

@media (prefers-reduced-motion: reduce) {
	iframe {
		transition: none;
	}
}

.caption {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: 12px 32px;

	p {
		flex: 1 1 320px;
		max-width: 64ch;
		font-size: 17px;
		line-height: 1.6;
	}

	a {
		color: var(--vp-c-brand-1);
		font-weight: 600;
	}
}

.play {
	border: 1px solid var(--vp-c-divider);
	color: var(--vp-c-brand-1);
}

.missing {
	padding: 48px 24px;
	border: 1px dashed var(--vp-c-border);
	border-radius: 12px;
	text-align: center;
}
</style>
