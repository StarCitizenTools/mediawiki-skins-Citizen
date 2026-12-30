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

The menu shows the links in `MediaWiki:Sidebar` until you give it its own. Declare it under `menu` in `MediaWiki:Citizen-site-column.json`:

```json
{
    "menu": [
        {
            "labelMsg": "navigation",
            "items": [
                { "id": "mainpage-description", "labelMsg": "mainpage-description", "link": "Main Page" },
                { "label": "Recent changes", "link": "Special:RecentChanges" }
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

Other skins keep using `MediaWiki:Sidebar`, and so does Citizen if the page has no valid `menu`. Menus that extensions add show after your sections.

An item with `items` is a group, which lists its items under it. If the group has a `link`, it comes first, as "Overview". Items nest up to three levels deep, so at the third level, a group's link and items are listed in its place.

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
| `items` | array | Optional. Makes the item a group. |

### Troubleshooting

- **A section or item is missing.** Citizen skips one with an invalid field, so check it against the tables above.
- **The menu still shows `MediaWiki:Sidebar`.** Check that `menu` is a list with at least one section that has items.
- **A change doesn't show.** Cached pages keep their old menu until the cache expires or the page is purged.
