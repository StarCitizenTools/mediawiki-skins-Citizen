import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import ColorToken from "../.vitepress/theme/components/ColorToken.vue";

vi.mock("vitepress", () => ({ withBase: (path: string) => path }));

const componentPath = resolve(import.meta.dirname, "../.vitepress/theme/components/ColorToken.vue");

describe("colors reference", () => {
	it("lists only tokens that the swatches have a color for", () => {
		const page = readFileSync(
				resolve(import.meta.dirname, "../src/reference/colors.md"),
				"utf8",
			),
			listed = [...page.matchAll(/--(?:[a-z]+-)?color-[\w-]+(?![\w*-])/g)].map(
				([name]) => name,
			),
			source = [
				...readFileSync(componentPath, "utf8").matchAll(/@import \(reference\) "([^"]+)"/g),
			]
				.map(([, path]) => readFileSync(resolve(dirname(componentPath), path), "utf8"))
				.join("\n"),
			declared = new Set([...source.matchAll(/^\s*(--[\w-]+):/gm)].map(([, name]) => name)),
			unknown = listed.filter((name) => !declared.has(name));

		expect(listed.length).toBeGreaterThan(0);
		expect(unknown).toEqual([]);
	});
});

describe("ColorToken", () => {
	it("shows the token name and copies it as var()", async () => {
		const writeText = vi.fn(() => Promise.resolve());
		vi.stubGlobal("navigator", { clipboard: { writeText } });
		const wrapper = mount(ColorToken, { slots: { default: "<code>--color-base</code>" } });

		await wrapper.get("button").trigger("click");

		expect(wrapper.get("code").text()).toBe("--color-base");
		expect(writeText).toHaveBeenCalledWith("var( --color-base )");
		vi.unstubAllGlobals();
	});
});
