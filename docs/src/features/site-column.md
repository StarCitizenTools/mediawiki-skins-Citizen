---
title: Site column
description: A column beside the header that holds the main menu.
---

# Site column

The site column sits beside the header and holds what belongs to the whole wiki: the main menu, with its items from `MediaWiki:Sidebar` or [its own page](#customize-the-menu), and the [site statistics](../config/index.md#wgcitizenenablesitecolumnstats). Panels about the current page go in the [page column](./page-column.md).

The menu button opens and closes it. On screens at least 1400px wide, it stays open beside the page until the reader closes it, and Citizen remembers that choice.

## Open by default

The column starts closed. To open it for readers who haven't chosen yet, add a default in `MediaWiki:Citizen-preferences.json`:

```json
{
  "preferences": {
    "citizen-feature-site-column-open": { "default": "1" }
  }
}
```

## Customize the menu

The menu lists the links in `MediaWiki:Sidebar` until you give it its own. To group its links, declare the menu under `menu` in `MediaWiki:Citizen-site-column.json`:

```json
{
    "menu": [
        {
            "labelMsg": "navigation",
            "items": [
                { "id": "mainpage-description", "labelMsg": "mainpage-description", "link": "Main Page", "icon": "home" },
                { "label": "Recent changes", "link": "Special:RecentChanges", "icon": "recentChanges" }
            ]
        },
        {
            "label": "Database",
            "items": [
                {
                    "label": "Locations",
                    "link": "Locations",
                    "items": [
                        { "label": "Arcadia", "link": "Arcadia" },
                        { "label": "Port Vell", "link": "Port Vell" }
                    ]
                }
            ]
        },
        {
            "items": [
                { "label": "Discord", "link": "https://discord.gg/example" }
            ]
        }
    ]
}
```

- **It replaces `MediaWiki:Sidebar`'s menus in Citizen only.** Other skins keep reading `MediaWiki:Sidebar`, and Citizen goes back to it when the page has no valid `menu`. Menus that extensions add still show, after your sections.
- **An item with `items` is a group.** Clicking it opens a panel: beside the column with a mouse on a screen at least 1120px wide, or in the menu's place on smaller screens and touchscreens. With a mouse, resting on a group opens its panel too. The panel lists the item's own `link` first, as "Overview", then its children. A group inside a panel opens beside it in the same way, or in the panel's place, with a button back. A group can hold groups, three levels of items in all. Items deeper than that are listed at the third level, so no link is lost.
- **The page being read is highlighted**, and so is each group that holds it. On smaller screens and touchscreens, opening the menu opens the panels down to that page. A link to a redirect doesn't highlight the page it leads to, so link the page itself.
- **Labels and links are used as typed.** For a label that follows the reader's language, name a message with `labelMsg` instead.
- **The upload link** goes at the end of the first section, or of the section [`$wgCitizenGlobalToolsPortlet`](../config/index.md#wgcitizenglobaltoolsportlet) names.

### Section fields

| Field | Type | Description |
| :--- | :--- | :--- |
| `labelMsg` / `label` | string | Optional. The heading, as an i18n message key or literal text; `labelMsg` wins if both are set. A section without one has no heading. |
| `id` | string | Optional. Lowercase letters, digits and hyphens, starting with a letter. It names the section for `$wgCitizenGlobalToolsPortlet` and gives it the HTML id `p-<id>`. Without one, the section goes by its label's message key or text, the way a heading in `MediaWiki:Sidebar` does. MediaWiki keeps some names for its own menus, and a section that goes by one is skipped: `tb`, `lang`, `actions`, `cactions`, `user-menu`, `personal`, `namespaces`, `views`, `variants`, `associated-pages`, `notifications`, `user-interface-preferences`, `user-page`, `SEARCH`, `TOOLBOX`, `LANGUAGES`, and any starting with `footer`. |
| `items` | array | Required. The section's items. |

### Item fields

| Field | Type | Description |
| :--- | :--- | :--- |
| `labelMsg` / `label` | string | Required. The link text, as an i18n message key or literal text; `labelMsg` wins if both are set. |
| `link` | string | A page title, such as `Special:RecentChanges`, or a URL. Required unless the item has `items`. |
| `id` | string | Optional. The same pattern as a section's. It gives the item the HTML id `n-<id>`, along with the tooltip and access key MediaWiki has for that id: `mainpage-description` brings back <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd> for the main page. On a group, they go to its "Overview" link, so the access key works only while the group's panel is open. |
| `icon` | string | Optional. Shown before the label: a Codex icon name or an embedded SVG. See [Icons](#icons) below. |
| `file` | string | Optional. The filename of an SVG uploaded to your wiki, used when `icon` is missing or isn't one of the supported values. See [Icons](#icons) below. |
| `items` | array | Optional. Makes the item a group of these items. |

### Icons

An icon is drawn in the color of the text beside it, so single-color glyphs work best. Three ways to provide one, the same as for [share services](./share.md#icons):

1. **A Codex icon**: set `icon` to the name of any [Codex icon](https://doc.wikimedia.org/codex/latest/icons/all-icons.html), such as `home` (or `cdxIconHome`). Icons that point one way are mirrored for right-to-left languages, just like in Codex itself. Which icons exist depends on the Codex version your MediaWiki ships.
2. **Embedded**: paste the SVG into the JSON as a data URI, such as `data:image/svg+xml;base64,...`.
3. **From your wiki's media library**: upload the SVG via `Special:Upload`, then add a `file` field with the filename.

### Troubleshooting

- **A section or item is missing.** Citizen skips one with an invalid field, so check it against the fields above, including the names a section can't go by. An item without `items` also needs a `link`.
- **The menu still shows `MediaWiki:Sidebar`.** Check that `menu` is a list with at least one section that has items.
- **An icon is missing.** Check the name against the [Codex icon list](https://doc.wikimedia.org/codex/latest/icons/all-icons.html), or that the file named in `file` exists. An icon name that resolves to nothing is left out, and the item shows without it. A `file` that doesn't exist leaves a blank space where the icon would be.
- **A change doesn't show.** Cached pages keep their old menu until the cache expires or the page is purged.
