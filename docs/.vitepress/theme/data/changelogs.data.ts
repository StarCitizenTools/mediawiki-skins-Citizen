import type { GetResponseDataTypeFromEndpointMethod } from "@octokit/types";
import MarkdownIt from "markdown-it";
import { defineLoader } from "vitepress";
import { GITHUB_OWNER, GITHUB_REPO } from "../../constants.ts";
import { octokit } from "../../github.ts";
import { extractContributors } from "../utils/contributors.ts";
import { formatChangelog } from "../utils/formatChangelog.ts";

type GitHubRelease = GetResponseDataTypeFromEndpointMethod<
	typeof octokit.repos.listReleases
>[number];

// Inlined into the client bundle, so keep only what the changelog pages read.
// Markdown is rendered here, so the browser does not have to do it.
export type Changelog = Pick<
	GitHubRelease,
	"tag_name" | "published_at" | "draft" | "prerelease"
> & {
	html: string;
	// Set only where the list shows different text from the release's own page.
	listHtml?: string;
	contributors: string[];
};

declare const data: Changelog[];
export { data };

const md = new MarkdownIt({ html: true }),
	pastReleasesNote = `Check out the [past release notes](https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases) if you’re upgrading from an earlier version. `;

export default defineLoader({
	async load(): Promise<Changelog[]> {
		const releases = await octokit.paginate(octokit.repos.listReleases, {
			owner: GITHUB_OWNER,
			repo: GITHUB_REPO,
			per_page: 100,
		});

		return releases.map(({ tag_name, published_at, body, draft, prerelease }) => ({
			tag_name,
			published_at,
			draft,
			prerelease,
			html: formatChangelog(md, body),
			listHtml: body?.includes(pastReleasesNote)
				? formatChangelog(md, body.replace(pastReleasesNote, ""))
				: undefined,
			contributors: extractContributors(body ?? ""),
		}));
	},
});
