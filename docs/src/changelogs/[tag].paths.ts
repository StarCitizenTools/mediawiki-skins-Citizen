import type { PageData } from "vitepress";
import { fetchReleases } from "../../.vitepress/releases.ts";
import {
	formatDate,
	renderReleasePage,
	versionOf,
} from "../../.vitepress/theme/utils/changelogPages.ts";

export default {
	async paths() {
		const releases = await fetchReleases();

		return releases.map((release) => ({
			params: { tag: release.tag, date: formatDate(release.publishedAt) },
			content: renderReleasePage(release, releases),
		}));
	},

	transformPageData({ params }: PageData): Partial<PageData> {
		const version = versionOf(params!.tag);

		return {
			title: `Citizen ${version} changelog`,
			titleTemplate: ":title",
			description: `Release notes for version ${version} of the Citizen skin for MediaWiki, released ${params!.date}.`,
		};
	},
};
