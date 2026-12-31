import { createHash } from "node:crypto";

/** Folder inside the recording that holds everything except the page itself. */
export const ASSET_DIR = "assets";

/** Stands in for the recorded wiki's own address. */
export const PUBLIC_ORIGIN = "https://wiki.example.org";

const CSS_URL = /url\(\s*(["']?)([^"')]+)\1\s*\)/g;

/**
 * File name for a recorded response. It is the content hash, so a changed file
 * is a new URL and an unchanged one stays cached.
 *
 * @param {Buffer} body
 * @param {string} contentType
 * @returns {string}
 */
export function assetName(body, contentType) {
	const extension = /javascript|css|svg|woff2|png/
		.exec(contentType)?.[0]
		.replace("javascript", "js");

	if (!extension) {
		throw new Error(`No file extension known for "${contentType}"`);
	}

	return `${createHash("sha256").update(body).digest("hex").slice(0, 16)}.${extension}`;
}

/**
 * URLs a stylesheet loads, resolved against the stylesheet. Inline data and
 * fragments need no request, so they are left out.
 *
 * @param {string} css
 * @param {string} base
 * @returns {string[]}
 */
export function cssUrls(css, base) {
	return [...css.matchAll(CSS_URL)]
		.map((match) => match[2])
		.filter((url) => !/^(data:|#)/.test(url))
		.map((url) => new URL(url, base).href);
}

/**
 * Points a stylesheet at the recorded files, which sit beside it.
 *
 * @param {string} css
 * @param {string} base
 * @param {Map<string, string>} names Recorded file names by URL.
 * @returns {string}
 */
export function rewriteCss(css, base, names) {
	return css.replaceAll(CSS_URL, (whole, _quote, url) => {
		const name = names.get(new URL(url, base).href);

		return name ? `url(${name})` : whole;
	});
}

/**
 * Points the page's own links and scripts at the recorded files, starts it with
 * the script that stands in for the wiki, and drops what only a live wiki has.
 *
 * @param {string} html
 * @param {string} base
 * @param {Map<string, string>} names Recorded file names by URL.
 * @param {string} standIn
 * @returns {string}
 */
export function rewriteHtml(html, base, names, standIn) {
	return html
		.replaceAll(/\b(href|src)="([^"]+)"/g, (whole, attribute, value) => {
			const name = names.get(resolve(value.replaceAll("&amp;", "&"), base));

			return name ? `${attribute}="${ASSET_DIR}/${name}"` : whole;
		})
		.replaceAll(/<link rel="(?:alternate|search|EditURI)"[^>]*>\n?/g, "")
		.replaceAll(new URL(base).origin, PUBLIC_ORIGIN)
		.replace(
			"<head>",
			() => `<head>\n<meta name="robots" content="noindex">\n<script>${standIn}</script>`,
		);
}

/**
 * @param {string} url
 * @param {string} base
 * @returns {string|undefined}
 */
function resolve(url, base) {
	return URL.canParse(url, base) ? new URL(url, base).href : undefined;
}
