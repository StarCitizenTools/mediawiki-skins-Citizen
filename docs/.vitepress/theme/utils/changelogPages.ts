import { GITHUB_OWNER, GITHUB_REPO } from "../../constants.ts";
import { extractContributors } from "./contributors.ts";
import { formatChangelog } from "./formatChangelog.ts";

export interface Release {
	tag: string;
	publishedAt: string;
	prerelease: boolean;
	body: string;
}

/**
 * Newest releases shown in full on the index, besides the latest stable one.
 * Older ones only get a link, so the page stays small.
 */
export const FULL_RELEASE_COUNT = 10;

// The no-break space is typed out so the .md output does not end headings in "&#x20;".
const LATEST_BADGE = '&nbsp;<Badge type="tip" text="Latest" />',
	PAST_RELEASES_NOTE = `Check out the [past release notes](https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases) if you’re upgrading from an earlier version. `,
	dateFormatter = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export function versionOf(tag: string): string {
	return tag.replace(/^v/, "");
}

export function formatDate(date: string): string {
	return dateFormatter.format(new Date(date));
}

export function extractCacheStatus(body: string): string | undefined {
	return /\*\*Cache status:\*\*\s*`?(clean|covered by compat|purge required)/i
		.exec(body)?.[1]
		.toLowerCase();
}

function findLatestTag(releases: Release[]): string | undefined {
	return releases.find((release) => !release.prerelease)?.tag;
}

function renderNotes(release: Release, body = release.body): string {
	const contributors = extractContributors(body),
		parts = [
			`<time datetime="${release.publishedAt}">${formatDate(release.publishedAt)}</time>`,
			// Pages are compiled as Vue templates, so v-pre keeps {{ }} in the notes literal.
			`<div v-pre>\n\n${formatChangelog(body)}\n\n</div>`,
		];

	if (contributors.length > 0) {
		const names = contributors.map((name) => `'${name}'`).join(", ");
		parts.push(`<ContributorList :contributors="[${names}]" />`);
	}

	return parts.join("\n\n");
}

/** Markdown for a release's own page. */
export function renderReleasePage(release: Release, releases: Release[]): string {
	const badge = release.tag === findLatestTag(releases) ? LATEST_BADGE : "";

	return `# Citizen ${versionOf(release.tag)}${badge}\n\n${renderNotes(release)}`;
}

function renderFullEntry(release: Release, isLatest: boolean): string {
	const link = `[${versionOf(release.tag)}](/changelogs/${release.tag})`,
		heading = isLatest ? `## ${link}${LATEST_BADGE} {#latest}` : `## ${link} {#${release.tag}}`;

	return `${heading}\n\n${renderNotes(release, release.body.replace(PAST_RELEASES_NOTE, ""))}`;
}

function renderRow(release: Release): string {
	const status = extractCacheStatus(release.body),
		suffix = status ? ` · Cache status: \`${status}\`` : "";

	return `- [${versionOf(release.tag)}](/changelogs/${release.tag}) · ${formatDate(release.publishedAt)}${suffix} {#${release.tag}}`;
}

/** Markdown for the index: the newest releases in full, then links grouped by major version. */
export function renderIndex(releases: Release[]): string {
	const latestTag = findLatestTag(releases),
		// The latest stable release stays in full even behind a long run of prereleases.
		isFull = (release: Release, index: number) =>
			index < FULL_RELEASE_COUNT || release.tag === latestTag,
		older = Map.groupBy(
			releases.filter((release, index) => !isFull(release, index)),
			(release) => versionOf(release.tag).split(".")[0],
		);

	return [
		...releases
			.filter(isFull)
			.map((release) => renderFullEntry(release, release.tag === latestTag)),
		...[...older].map(
			([major, group]) =>
				`## Older ${major}.x releases {#older-${major}-x}\n\n${group.map((release) => renderRow(release)).join("\n")}`,
		),
	].join("\n\n");
}
