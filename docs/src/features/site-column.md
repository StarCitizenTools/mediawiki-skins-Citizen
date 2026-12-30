---
title: Site column
description: A column beside the header that holds the main menu.
---

# Site column

The site column sits beside the header and holds what belongs to the whole wiki: the main menu, with its items from `MediaWiki:Sidebar` or [its own page](#customize-the-menu), any [panels](#add-a-panel) your wiki adds, and the [site statistics](../config/index.md#wgcitizenenablesitecolumnstats). Panels about the current page go in the [page column](./page-column.md).

The menu button opens and closes it. On screens at least 1400px wide, it stays open beside the page until the reader closes it, and Citizen remembers that choice. On phones, it opens as a card next to the header, like the other menus.

## Open by default

The column starts closed. To open it for readers who haven't chosen yet, add a default in `MediaWiki:Citizen-preferences.json`:

```json
{
  "preferences": {
    "citizen-feature-site-column-open": { "default": "1" }
  }
}
```

## Add a panel

To show content below the menu, such as a list of [recent changes](../customization/recipes.md#show-recent-changes-in-the-site-column), add a [panel](./panels.md#adding-a-panel) with `column` set to `"site"`.

## Customize the menu

The menu shows the links in `MediaWiki:Sidebar` until you give it its own. List its sections in `MediaWiki:Citizen-main-menu.json`:

```json
[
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
```

Other skins keep using `MediaWiki:Sidebar`, and so does Citizen if the page has no valid section. Menus that extensions add show after your sections.

An item with `items` is a group, which opens its items in a panel. If the group has a `link`, the panel starts with it, as "Overview". Items nest up to three levels deep, so a group at the third level doesn't open: its link and items are listed in its place.

### Section fields

| Field | Type | Description |
| :--- | :--- | :--- |
| `labelMsg` / `label` | string | Optional. The heading. `label` is shown as typed, while `labelMsg` names an i18n message, so the heading follows the reader's language. |
| `id` | string | Optional. Lowercase letters, digits and hyphens, starting with a letter. It gives the section the HTML id `p-<id>`, and it's the name [`$wgCitizenGlobalToolsPortlet`](../config/index.md#wgcitizenglobaltoolsportlet) uses for it. |
| `items` | array | Required. The section's items. |

### Item fields

| Field | Type | Description |
| :--- | :--- | :--- |
| `labelMsg` / `label` | string | Required. The link text, as typed or from an i18n message, like a section's heading. |
| `link` | string | A page title, such as `Special:RecentChanges`, or a URL. Required unless the item has `items`. |
| `id` | string | Optional. The same pattern as a section's. It gives the item the HTML id `n-<id>`, along with the tooltip and access key MediaWiki has for that id: `mainpage-description` brings back <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd> for the main page. |
| `icon` | string | Optional. A Codex icon name or an embedded SVG. See [Icons](#icons). |
| `file` | string | Optional. An SVG uploaded to your wiki, used if `icon` is missing, or is neither a Codex icon name nor an SVG data URI. See [Icons](#icons). |
| `items` | array | Optional. Makes the item a group. |

### Icons

Icons take the color of the text beside them, so single-color glyphs work best. You can set one the same ways as for [share services](./share.md#icons):

1. **A Codex icon**: set `icon` to the name of a [Codex icon](https://doc.wikimedia.org/codex/latest/icons/all-icons.html), such as `home` or `cdxIconHome`. Which icons exist depends on the Codex version your MediaWiki ships.
2. **Embedded**: set `icon` to the SVG as a data URI, such as `data:image/svg+xml;base64,...`.
3. **Uploaded**: upload the SVG to your wiki, then set `file` to its filename.

### Troubleshooting

- **A section or item is missing.** Citizen skips one with an invalid field, so check it against the tables above.
- **The menu still shows `MediaWiki:Sidebar`.** Check that the page is a list with at least one section that has items.
- **An icon is missing, or there's a blank space where it should be.** Check the name against the [Codex icon list](https://doc.wikimedia.org/codex/latest/icons/all-icons.html), or that the file named in `file` exists.
- **The current page isn't highlighted.** Its link probably points to a redirect. Link the page itself.
- **A change doesn't show.** Cached pages keep their old menu until the cache expires or the page is purged.
