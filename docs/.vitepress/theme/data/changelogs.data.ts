import type { GetResponseDataTypeFromEndpointMethod } from "@octokit/types";
import { defineLoader } from "vitepress";
import { GITHUB_OWNER, GITHUB_REPO } from "../../constants.ts";
import { octokit } from "../../github.ts";

type GitHubRelease = GetResponseDataTypeFromEndpointMethod<
	typeof octokit.repos.listReleases
>[number];

// Inlined into the client bundle, so keep only what the changelog pages read.
export type Changelog = Pick<
	GitHubRelease,
	"tag_name" | "published_at" | "body" | "draft" | "prerelease"
>;

declare const data: Changelog[];
export { data };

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
			body,
			draft,
			prerelease,
		}));
	},
});
