import { fetchReleases } from "../../.vitepress/releases.ts";
import { renderIndex } from "../../.vitepress/theme/utils/changelogPages.ts";

// A dynamic route with a single page: only dynamic routes can have their
// Markdown generated at build time, which keeps the release data out of the
// client bundle.
export default {
	async paths() {
		return [{ params: { index: "index" }, content: renderIndex(await fetchReleases()) }];
	},
};
