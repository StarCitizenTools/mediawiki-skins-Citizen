/**
 * What the throwaway wiki holds. Besides the article, it is here for the
 * command palette to find: people, categories, files and an edit history.
 */

import { readdirSync, readFileSync } from "node:fs";
import { join, parse } from "node:path";
import { PLAYED } from "./parts.js";

/** @param {string} name A file next to this module. */
const read = (name) => readFileSync(join(import.meta.dirname, name), "utf8"),
	article = read("article.wikitext"),
	unchecked = article.replace("| condition = Unharmed", "| condition = Unknown");

export const ARTICLE = "Small cylinder (5.1in)";

export const USERS = ["Kim", "Robin", "Sasha"];

/**
 * Edits in the order they are made.
 *
 * @type {{ title: string, user: string, summary: string, text: string }[]}
 */
export const EDITS = [
	{
		title: "MediaWiki:Citizen.css",
		user: "Kim",
		summary: "Style the infobox",
		text: read("wiki.css"),
	},
	{
		title: "MediaWiki:Citizen-preferences.json",
		user: "Kim",
		summary: "Offer two themes",
		text: read("preferences.json"),
	},
	{
		title: "Template:Infobox cylinder",
		user: "Kim",
		summary: "Add an infobox for cylinders",
		text: read("infobox.wikitext"),
	},
	{
		title: "Category:Objects that must remain unharmed",
		user: "Kim",
		summary: "Start a category",
		text: "Please be careful with these.",
	},
	{
		title: "Category:Cylinders",
		user: "Kim",
		summary: "Start a category",
		text: "All known cylinders.\n\n[[Category:Objects that must remain unharmed]]",
	},
	{
		title: "Main Page",
		user: "Kim",
		summary: "Welcome everyone",
		text: "Welcome to Cylinderpedia. Please do not harm the [[Small cylinder (5.1in)|cylinder]].",
	},
	{
		title: "Larger object",
		user: "Robin",
		summary: "Start the page",
		text: "It must also remain unharmed.\n\n[[Category:Objects that must remain unharmed]]",
	},
	{
		title: "Cylinder safety",
		user: "Sasha",
		summary: "Write down the rules",
		text: "Please read this first.\n\n[[Category:Cylinders]]",
	},
	{
		title: ARTICLE,
		user: "Kim",
		summary: "Start the page",
		text: unchecked.slice(
			unchecked.indexOf("The '''small cylinder'''"),
			unchecked.indexOf("== Handling =="),
		),
	},
	{
		title: ARTICLE,
		user: "Robin",
		summary: "Add an infobox and handling instructions",
		text: unchecked.slice(0, unchecked.indexOf("== Removal from tubes ==")),
	},
	{
		title: ARTICLE,
		user: "Sasha",
		summary: "List the suggested removal methods",
		text: unchecked,
	},
	{
		title: ARTICLE,
		user: "Robin",
		summary: "Confirm that the cylinder is unharmed",
		text: article,
	},
];

const files = readdirSync(join(import.meta.dirname, "files")).map((name) => parse(name).name),
	categories = EDITS.map(({ title }) => /^Category:(.+)/.exec(title)?.[1]).filter(Boolean);

/** What to look up in the command palette, so that the answers are recorded. */
export const LOOKUPS = [
	PLAYED,
	"/file:",
	...USERS.map((name) => `/user:${name}`),
	...files.map((name) => `/file:${name}`),
	...categories.map((name) => `/cat:${name}`),
];
