import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";
import HomeWikis from "../.vitepress/theme/components/home/HomeWikis.vue";

vi.mock("../.vitepress/theme/data/showcase.data.ts", () => ({
	data: [
		...Array.from({ length: 20 }, (_, index) => ({
			name: `Wiki ${index}`,
			url: `https://${index}.example`,
			shot: `shots/${index}.webp`,
		})),
		{ name: "Star Citizen Wiki", url: "https://starcitizen.tools", shot: "shots/sc.webp" },
		{ name: "No picture", url: "https://none.example" },
	],
}));

describe("HomeWikis", () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("lists ten wikis with a screenshot, the Star Citizen Wiki among them", async () => {
		// Often enough that a list without that rule could not pass by luck.
		const visits = Array.from({ length: 30 }, () => mount(HomeWikis));

		await nextTick();

		for (const visit of visits) {
			const names = visit.findAll("button").map((button) => button.text());

			expect(new Set(names).size).toBe(10);
			expect(names).toContain("Star Citizen Wiki");
			expect(names).not.toContain("No picture");
		}
	});

	it("shows the wiki's initial when its screenshot is gone", async () => {
		const wrapper = mount(HomeWikis);

		await nextTick();
		await wrapper.get("img").trigger("error");

		expect(wrapper.find("img").exists()).toBe(false);
		expect(wrapper.find(".wikis__monogram").text()).not.toBe("");

		await wrapper.findAll("button")[1].trigger("click");

		expect(wrapper.find("img").exists()).toBe(true);
	});

	it("opens the first wiki of the list", async () => {
		const wrapper = mount(HomeWikis);

		await nextTick();

		expect(wrapper.find("button").attributes("aria-pressed")).toBe("true");
		expect(wrapper.find("img").attributes("src")).toContain("shots/");
	});

	it("shows the wiki the mouse rests on, but not one it only passes", async () => {
		const wrapper = mount(HomeWikis);

		// The random pick replaces the buttons.
		await nextTick();

		const [, passed, rested] = wrapper.findAll("button"),
			mouse = { pointerType: "mouse" };

		passed.element.dispatchEvent(new PointerEvent("pointermove", mouse));
		passed.element.dispatchEvent(new PointerEvent("pointerleave", mouse));
		vi.runAllTimers();
		await nextTick();

		expect(passed.attributes("aria-pressed")).toBe("false");

		rested.element.dispatchEvent(new PointerEvent("pointermove", mouse));
		vi.runAllTimers();
		await nextTick();

		expect(rested.attributes("aria-pressed")).toBe("true");
	});
});
