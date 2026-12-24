import { describe, expect, it } from "vitest";
import {
	extractCacheStatus,
	FULL_RELEASE_COUNT,
	renderIndex,
	renderReleasePage,
	type Release,
} from "../.vitepress/theme/utils/changelogPages.ts";

function release(tag: string, overrides: Partial<Release> = {}): Release {
	return {
		tag,
		publishedAt: "2026-10-27T23:30:00Z",
		prerelease: false,
		body: `Notes for ${tag}`,
		...overrides,
	};
}
import { formatChangelog } from "../.vitepress/theme/utils/formatChangelog.ts";

describe("extractCacheStatus", () => {
	it("reads the status from the callout", () => {
		expect(extractCacheStatus("> 🧩 **Cache status:** covered by compat — set it")).toBe(
			"covered by compat",
		);
		expect(extractCacheStatus("> **Cache status:** `purge required`")).toBe("purge required");
	});

	it("returns nothing when the notes have no status", () => {
		expect(extractCacheStatus("* fix cache handling")).toBeUndefined();
	});
});

describe("renderReleasePage", () => {
	it("renders the notes, date and contributors", () => {
		const current = release("v3.25.0", { body: "## Fixes\r\n\r\n* a fix (by @daisy40)" }),
			page = renderReleasePage(current, [current]);

		expect(page).toContain("# Citizen 3.25.0&nbsp;<Badge");
		expect(page).toContain("Oct 27, 2026");
		expect(page).toContain("<div v-pre>\n\n### Fixes\n\n* a fix");
		expect(page).toContain("<ContributorList :contributors=\"['daisy40']\" />");
	});

	it("does not mark a prerelease as the latest", () => {
		const beta = release("v4.0.0-beta", { prerelease: true }),
			stable = release("v3.25.0");

		expect(renderReleasePage(beta, [beta, stable])).not.toContain("<Badge");
		expect(renderReleasePage(stable, [beta, stable])).toContain("<Badge");
	});
});

describe("formatChangelog", () => {
	it("escapes tags and braces outside code", () => {
		expect(formatChangelog("* fix <section> in {foo}")).toBe(
			String.raw`* fix \<section> in \{foo}`,
		);
		expect(formatChangelog("* add `{{` and `<b>`")).toBe("* add `{{` and `<b>`");
		expect(formatChangelog("```\n<b>{x}\n```")).toBe("```\n<b>{x}\n```");
		expect(formatChangelog("<https://example.org>")).toBe("<https://example.org>");
	});
});

describe("renderIndex", () => {
	const newest = Array.from({ length: FULL_RELEASE_COUNT }, (_, i) =>
			release(`v4.${FULL_RELEASE_COUNT - i}.0`),
		),
		older = [release("v3.25.0", { body: "**Cache status:** clean — ok" }), release("v2.1.0")];

	it("shows only the newest releases in full", () => {
		const index = renderIndex([...newest, ...older]);

		expect(index).toContain("Notes for v4.1.0");
		expect(index).not.toContain("Notes for v2.1.0");
	});

	it("keeps the latest stable release in full behind many prereleases", () => {
		const betas = newest.map((beta) => ({ ...beta, prerelease: true })),
			index = renderIndex([...betas, ...older]);

		expect(index).toContain("{#latest}");
		expect(index).not.toContain("## Older 3.x releases");
	});

	it("links older releases by major version and keeps their anchors", () => {
		const index = renderIndex([...newest, ...older]);

		expect(index).toContain("## Older 3.x releases");
		expect(index).toContain(
			"- [3.25.0](/changelogs/v3.25.0) · Oct 27, 2026 · Cache status: `clean` {#v3.25.0}",
		);
		expect(index).toContain("## Older 2.x releases");
		expect(index).toContain("[2.1.0](/changelogs/v2.1.0) · Oct 27, 2026 {#v2.1.0}");
	});
});
