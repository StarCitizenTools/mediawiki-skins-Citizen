import type { Plugin } from "vite";
import { fetchReleases } from "./releases.ts";
import { renderIndex } from "./theme/utils/changelogPages.ts";

const MARKER = "<!-- @changelogs -->";

/**
 * Fills in the release list on the changelogs index at build time, which keeps
 * the release data out of the client bundle. Must run before the llms plugin,
 * so the .md output has the list too.
 */
export function changelogIndexPlugin(): Plugin {
	// Shared by the client and server builds, so releases are only fetched once.
	let index: Promise<string> | undefined;

	return {
		name: "citizen:changelog-index",
		enforce: "pre",
		async transform(code, id) {
			if (!id.endsWith("/changelogs/index.md") || !code.includes(MARKER)) {
				return null;
			}

			index ??= fetchReleases().then(renderIndex);
			const content = await index;
			return { code: code.replace(MARKER, () => content), map: null };
		},
	};
}
