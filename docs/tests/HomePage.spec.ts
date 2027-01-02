import { shallowMount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import { ref } from "vue";
import HomePage from "../.vitepress/theme/components/home/HomePage.vue";
import HomeWikis from "../.vitepress/theme/components/home/HomeWikis.vue";

const theme = ref({});

vi.mock("vitepress", () => ({
	useData: () => ({ theme }),
	withBase: (path: string) => (path.startsWith("/") ? `/base${path}` : path),
}));
vi.mock("vitepress/theme", () => ({ VPButton: { template: "<a />" } }));
vi.mock("../.vitepress/theme/data/home.data.ts", () => ({
	data: { version: "4.0.0", mediaWiki: "1.47" },
}));
vi.mock("../.vitepress/theme/data/showcase.data.ts", () => ({ data: [] }));

describe("HomePage", () => {
	it("shows wikis and links to the showcase beside it on main", () => {
		theme.value = { docsVersion: "main", showcaseLink: { link: "/community/showcase" } };

		const wrapper = shallowMount(HomePage);

		expect(wrapper.findComponent(HomeWikis).exists()).toBe(true);
		expect(wrapper.find(".hero .more").attributes("href")).toBe("/base/community/showcase");
	});

	it("leaves the wikis out of a release's docs and links to the live showcase", () => {
		const link = "https://docs.example/community/showcase";
		theme.value = { docsVersion: "v4.1", showcaseLink: { link, target: "_self" } };

		const wrapper = shallowMount(HomePage);

		expect(wrapper.findComponent(HomeWikis).exists()).toBe(false);
		expect(wrapper.find(".hero .more").attributes()).toMatchObject({
			href: link,
			target: "_self",
		});
	});
});
