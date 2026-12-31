/**
 * What the homepage relies on inside the recorded page. Kept apart from the
 * homepage so that record.js can check all of it against the real skin.
 */

/** The width below which Citizen moves its header to the top or bottom edge. */
export const DESKTOP_WIDTH = 1120;

/** Widest first. `from` is the narrowest space that still looks like the device. */
export const DEVICES = /** @type {const} */ ([
	{ id: "desktop", label: "Desktop", width: 1152, from: DESKTOP_WIDTH },
	{ id: "tablet", label: "Tablet", width: 768, from: 640 },
	{ id: "phone", label: "Phone", width: 390, from: 0 },
]);

export const FRAME_HEIGHT = 680;

/** The module that makes the skin's buttons work. */
export const SCRIPTS_MODULE = "skins.citizen.scripts";

export const HUE_VARIABLE = "--color-primary-oklch__h";

/** What the root's class for each choice starts with. */
export const CLASS_PREFIXES = {
	theme: "skin-theme-clientpref-",
	desktop: "citizen-header-position-",
	mobile: "citizen-header-position-mobile-",
};

/** Where the header can go, above and below DESKTOP_WIDTH. */
export const POSITIONS = /** @type {const} */ ({
	desktop: ["left", "right", "top", "bottom"],
	mobile: ["top", "bottom"],
});

/** Buttons the homepage presses. */
export const BUTTONS = {
	column: ".citizen-site-column > button",
	palette: "#citizen-search-button",
	prefs: ".citizen-preferences-dropdown > button",
};

export const PALETTE = {
	backdrop: ".citizen-command-palette-backdrop",
	input: ".citizen-command-palette input",
	option: ".citizen-command-palette [role=option]",
};

/** The command the homepage types into the palette by itself. */
export const PLAYED = "/hist:";

/** The theme choices in the preferences panel, there once it has been opened. */
export const THEME_OPTION = 'input[name="skin-theme"]';

/** What fades while the homepage points at one part of the page. */
export const FADED = {
	tools: [
		".citizen-header",
		".citizen-page-heading",
		".citizen-body",
		".citizen-page-aside",
		".citizen-dock__start",
	],
	toc: [
		".citizen-header",
		".citizen-page-heading",
		".citizen-page-actions",
		".citizen-body",
		".citizen-dock__end",
	],
};

/** @returns {string} Styles for the page, keyed on the root's data-demo-part. */
export function partStyles() {
	const faded = Object.entries(FADED).map(
		([part, selectors]) =>
			`:root[data-demo-part="${part}"] :is(${selectors.join(",")}){opacity:.2}`,
	);

	// Without its own overscroll rules, a swipe that has nothing left to scroll in
	// the frame goes on to the homepage, even with a panel open.
	return `${faded.join("")}
*{overscroll-behavior:auto!important}
:is(${[...new Set(Object.values(FADED).flat())].join(",")}){transition:opacity .2s}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}`;
}
