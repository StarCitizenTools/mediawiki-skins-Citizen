import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { defineLoader } from "vitepress";
import skin from "../../../../skin.json";

const DOCS = resolve(import.meta.dirname, "../../.."),
	RECORDING = resolve(DOCS, "src/public/demo/index.html"),
	SKIN = resolve(DOCS, "../skin.json");

export interface HomeData {
	/** Whether `npm run docs:demo` has been run in this checkout. */
	hasDemo: boolean;
	/** The skin's version, such as "4.0.0". */
	version: string;
	/** The oldest MediaWiki it runs on, such as "1.47". */
	mediaWiki: string;
}

declare const data: HomeData;
export { data };

export default defineLoader({
	watch: [RECORDING, SKIN],
	load(): HomeData {
		return {
			hasDemo: existsSync(RECORDING),
			version: skin.version,
			mediaWiki: /\d+\.\d+/.exec(skin.requires.MediaWiki)?.[0] ?? "",
		};
	},
});
