import { GITHUB_OWNER, GITHUB_REPO } from "./constants.ts";
import { octokit } from "./github.ts";
import type { Release } from "./theme/utils/changelogPages.ts";

/** Published releases, newest first. Build-time only. */
export async function fetchReleases(): Promise<Release[]> {
	const releases = await octokit.paginate(octokit.repos.listReleases, {
		owner: GITHUB_OWNER,
		repo: GITHUB_REPO,
		per_page: 100,
	});

	return releases
		.filter((release) => !release.draft && release.tag_name && release.published_at)
		.map((release) => ({
			tag: release.tag_name,
			publishedAt: release.published_at!,
			prerelease: release.prerelease,
			body: release.body ?? "",
		}))
		.toSorted((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}
