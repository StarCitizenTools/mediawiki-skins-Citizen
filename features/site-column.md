---
url: /features/site-column.md
description: A column beside the header that holds the main menu.
---

# Site column

The site column sits beside the header and holds what belongs to the whole wiki: the main menu, with its items from `MediaWiki:Sidebar`, and the [site statistics](../config/index.md#wgcitizenenablesitecolumnstats). Panels about the current page go in the [page column](./page-column.md).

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
