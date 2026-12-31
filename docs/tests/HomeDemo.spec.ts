import { beforeEach, describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { ref } from "vue";
import HomeDemo from "../.vitepress/theme/components/home/HomeDemo.vue";
import { closePanels, devicesFor, setTheme, swapClass } from "../.vitepress/theme/utils/demo.ts";

const { home } = vi.hoisted(() => ({ home: { hasDemo: true } }));

vi.mock("vitepress", () => ({
	useData: () => ({ isDark: ref(false) }),
	withBase: (path: string) => `/v4.0${path}`,
}));
vi.mock("../.vitepress/theme/data/home.data.ts", () => ({ data: home }));

class NoObserver {
	observe() {}
	disconnect() {}
}

function hue(): string {
	return document.documentElement.style.getPropertyValue("--color-primary-oklch__h");
}

beforeEach(() => {
	home.hasDemo = true;
	vi.stubGlobal("ResizeObserver", NoObserver);
	document.documentElement.removeAttribute("style");
});

describe("devicesFor", () => {
	it.each([
		[1152, ["desktop", "tablet", "phone"]],
		[1000, ["tablet", "phone"]],
		[772, ["tablet", "phone"]],
		[342, ["phone"]],
	])("offers what fits in %i pixels", (space, expected) => {
		expect(devicesFor(space).map(({ id }) => id)).toEqual(expected);
	});
});

describe("swapClass", () => {
	it("leaves classes with a longer prefix alone", () => {
		const root = document.createElement("html");

		root.className = "position-left position-mobile-bottom";
		swapClass(root, "position-", "top", ["left", "right", "top", "bottom"]);

		expect([...root.classList]).toEqual(["position-mobile-bottom", "position-top"]);
	});
});

describe("setTheme", () => {
	it("keeps an opened preferences panel in step", () => {
		const page = document.implementation.createHTMLDocument();

		page.body.innerHTML = `
			<input type="radio" name="skin-theme" value="day" checked>
			<input type="radio" name="skin-theme" value="night">`;
		setTheme(page, true);

		expect(page.documentElement.className).toBe("skin-theme-clientpref-night");
		expect(page.querySelector<HTMLInputElement>("[value=night]")?.checked).toBe(true);
	});
});

describe("closePanels", () => {
	it("copes with a page that has nothing open", () => {
		document.body.innerHTML = `<div popover></div>`;

		expect(() => {
			closePanels(window);
		}).not.toThrow();
	});

	it("closes a dialog, calls off a loading palette and leaves the focus alone", () => {
		document.body.innerHTML = `<input><dialog open></dialog><button></button>`;

		const input = document.querySelector("input")!,
			dialog = document.querySelector("dialog")!,
			keys: string[] = [];

		// Missing from jsdom.
		dialog.close = () => {
			dialog.open = false;
		};
		input.focus();
		document.addEventListener(
			"keydown",
			({ key }) => {
				keys.push(key);
				document.querySelector("button")!.focus();
			},
			{ once: true },
		);
		closePanels(window);

		expect(dialog.open).toBe(false);
		expect(keys).toEqual(["Escape"]);
		expect(document.activeElement).toBe(input);
	});
});

describe("HomeDemo", () => {
	it("shows the recording of its own docs version", () => {
		const wrapper = mount(HomeDemo);

		expect(wrapper.get("iframe").attributes("src")).toBe("/v4.0/demo/index.html");
	});

	it("says how to record the demo when there is none, and keeps the slider", () => {
		home.hasDemo = false;

		const wrapper = mount(HomeDemo);

		expect(wrapper.find("iframe").exists()).toBe(false);
		expect(wrapper.text()).toContain("npm run docs:demo");
		expect(wrapper.find("input[type=range]").exists()).toBe(true);
	});

	it("recolors the docs with the slider, until the visitor leaves the page", async () => {
		const wrapper = mount(HomeDemo);

		await wrapper.get("input[type=range]").setValue("150");

		expect(hue()).toBe("150");

		wrapper.unmount();

		expect(hue()).toBe("");
	});

	it("shows the setting behind the header's position", async () => {
		const wrapper = mount(HomeDemo),
			positions = wrapper.get("[aria-label='Header position']");

		await positions.findAll("button")[1].trigger("click");

		expect(wrapper.text()).toContain("$wgCitizenHeaderPosition = 'right';");
	});
});
