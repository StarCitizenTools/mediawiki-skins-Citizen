import { describe, expect, it } from "vitest";
import { assetName, cssUrls, rewriteCss, rewriteHtml } from "../scripts/demo/lib.js";

const BASE = "http://localhost:1234/w/load.php?only=styles";

describe("assetName", () => {
	it("gives the same content the same name", () => {
		const first = assetName(Buffer.from("a"), "text/css; charset=utf-8"),
			second = assetName(Buffer.from("a"), "text/css");

		expect(first).toBe(second);
		expect(first).toMatch(/^[0-9a-f]{16}\.css$/);
	});

	it("refuses a type it has no extension for", () => {
		expect(() => assetName(Buffer.from("a"), "text/html")).toThrow("text/html");
	});
});

describe("cssUrls", () => {
	it("resolves quoted and unquoted URLs, and skips inline ones", () => {
		const css = `a{mask:url(/w/a.svg?1)}b{src:url( "b.woff2" )}c{mask:url(data:image/svg+xml;x)}d{filter:url(#f)}`;

		expect(cssUrls(css, BASE)).toEqual([
			"http://localhost:1234/w/a.svg?1",
			"http://localhost:1234/w/b.woff2",
		]);
	});
});

describe("rewriteCss", () => {
	it("points at recorded files and leaves the rest alone", () => {
		const names = new Map([["http://localhost:1234/w/a.svg?1", "abc.svg"]]);

		expect(rewriteCss("a{mask:url('/w/a.svg?1')}b{mask:url(/w/b.svg)}", BASE, names)).toBe(
			"a{mask:url(abc.svg)}b{mask:url(/w/b.svg)}",
		);
	});
});

describe("rewriteHtml", () => {
	it("points at recorded files whose URL is escaped in the markup", () => {
		const names = new Map([["http://localhost:1234/w/load.php?a=1&b=2", "abc.css"]]),
			html = `<head><link rel="stylesheet" href="/w/load.php?a=1&amp;b=2"></head>`;

		expect(rewriteHtml(html, BASE, names, "")).toContain(`href="assets/abc.css"`);
	});

	it("puts the stand-in before every script of the page", () => {
		const html = `<head><script>page()</script></head>`,
			result = rewriteHtml(html, BASE, new Map(), "standIn('$&')");

		expect(result.indexOf("standIn('$&')")).toBeLessThan(result.indexOf("page()"));
		expect(result).toContain("standIn('$&')");
	});

	it("leaves no trace of the recorded wiki's address", () => {
		const html = `<head><link rel="EditURI" href="http://localhost:1234/w/api.php"></head><a href="http://localhost:1234/x">x</a>`,
			result = rewriteHtml(html, BASE, new Map(), "");

		expect(result).not.toContain("localhost");
		expect(result).not.toContain("EditURI");
	});
});
