import {
	BUTTONS,
	CLASS_PREFIXES,
	DEVICES,
	PALETTE,
	PLAYED,
	SCRIPTS_MODULE,
	THEME_OPTION,
} from "../../../scripts/demo/parts.js";

export type DeviceId = (typeof DEVICES)[number]["id"];

export type Panel = keyof typeof BUTTONS;

declare global {
	interface Window {
		/** ResourceLoader's queue: callbacks to run once their modules have. */
		RLQ?: { push: (entry: [string, () => void]) => void };
	}
}

/** The frame's window, whose constructors are not the homepage's. */
export type DemoWindow = Window & typeof globalThis;

/** The devices that fit, starting with the one that takes all the space. */
export function devicesFor(space: number): (typeof DEVICES)[number][] {
	return DEVICES.filter(({ from }) => from <= space);
}

/** Swaps the one class that starts with the prefix. */
export function swapClass(
	root: HTMLElement,
	prefix: string,
	value: string,
	all: readonly string[],
) {
	root.classList.remove(...all.map((one) => prefix + one));
	root.classList.add(prefix + value);
}

export function setTheme(page: Document, isDark: boolean) {
	const theme = isDark ? "night" : "day";

	swapClass(page.documentElement, CLASS_PREFIXES.theme, theme, ["os", "day", "night"]);

	// The preferences panel keeps its own record of the choice once it has been
	// opened, and would ignore a click on what it believes is already chosen.
	const option = page.querySelector<HTMLInputElement>(`${THEME_OPTION}[value="${theme}"]`);

	if (option && !option.checked) {
		option.click();
	}
}

function wait(ms: number, signal?: AbortSignal): Promise<void> {
	return new Promise((resolve, reject) => {
		const timer = setTimeout(resolve, ms);

		signal?.addEventListener("abort", () => {
			clearTimeout(timer);
			reject(new DOMException("Stopped", "AbortError"));
		});
	});
}

async function waitFor<T extends Element>(
	page: Document,
	selector: string,
	signal?: AbortSignal,
): Promise<T | undefined> {
	for (let tries = 0; tries < 100; tries += 1) {
		const element = page.querySelector<T>(selector);

		if (element) {
			return element;
		}

		// oxlint-disable-next-line no-await-in-loop -- polling
		await wait(50, signal);
	}

	return undefined;
}

/** Resolves once the skin's own scripts listen to its buttons. */
export function whenReady(win: DemoWindow): Promise<void> {
	return new Promise((resolve) => {
		win.RLQ ??= [];
		win.RLQ.push([SCRIPTS_MODULE, resolve]);
	});
}

function setQuery(win: DemoWindow, input: HTMLInputElement, query: string) {
	input.value = query;
	input.dispatchEvent(new win.Event("input", { bubbles: true }));
}

/**
 * Keeps the skin from moving the focus into the frame, which would also scroll
 * the homepage there.
 *
 * @returns Lets it move the focus again.
 */
function muteFocus({ HTMLElement: { prototype } }: DemoWindow): () => void {
	const focus = Object.getOwnPropertyDescriptor(prototype, "focus") ?? {};

	Object.defineProperty(prototype, "focus", { ...focus, value: () => {} });

	return () => {
		Object.defineProperty(prototype, "focus", focus);
	};
}

/** Closes whatever is open on the page, or about to open. */
export function closePanels(win: DemoWindow) {
	const page = win.document,
		focused = document.activeElement,
		unmute = muteFocus(win);

	page.querySelector<HTMLElement>(PALETTE.backdrop)?.click();
	// A palette that is still loading has no backdrop yet, but Escape calls it off.
	page.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
	for (const dialog of page.querySelectorAll<HTMLDialogElement>("dialog[open]")) {
		dialog.close();
	}
	for (const popover of page.querySelectorAll<HTMLElement>('[popover]:not([popover="manual"])')) {
		if (popover.matches(":popover-open")) {
			popover.hidePopover();
		}
	}
	unmute();

	// The browser itself hands the focus back to the button that opened a dialog.
	if (focused instanceof HTMLElement && focused !== document.activeElement) {
		focused.focus({ preventScroll: true });
	}
}

export async function openPanel(win: DemoWindow, panel: Panel, query = "", signal?: AbortSignal) {
	closePanels(win);
	win.document.querySelector<HTMLElement>(BUTTONS[panel])?.click();

	if (panel === "palette") {
		const input = await waitFor<HTMLInputElement>(win.document, PALETTE.input, signal);

		if (input && query) {
			setQuery(win, input, query);
		}
	}
}

/**
 * Opens the command palette, lists its modes and steps into one of them.
 *
 * Nobody pressed anything inside the page, so it must not take the reader's
 * focus, nor scroll the homepage to itself by doing so.
 */
export async function playPalette(win: DemoWindow, signal: AbortSignal) {
	const unmute = muteFocus(win);

	// At once, so that a panel the visitor opens instead can take the focus.
	signal.addEventListener("abort", unmute);

	try {
		await wait(600, signal);
		await openPanel(win, "palette", "", signal);
		await wait(900, signal);

		const input = win.document.querySelector<HTMLInputElement>(PALETTE.input);

		if (input) {
			setQuery(win, input, "/");
			await wait(1100, signal);

			// Typed rather than picked with the arrow keys: the palette starts from
			// the row under the mouse, and scrolls to each row it highlights.
			for (let typed = 2; typed <= PLAYED.length; typed += 1) {
				setQuery(win, input, PLAYED.slice(0, typed));
				// oxlint-disable-next-line no-await-in-loop -- one letter at a time
				await wait(140, signal);
			}

			await wait(1800, signal);
		}

		closePanels(win);
	} catch (error) {
		if (!signal.aborted) {
			throw error;
		}
	} finally {
		unmute();
	}
}
