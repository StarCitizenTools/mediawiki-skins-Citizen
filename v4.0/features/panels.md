---
url: /v4.0/features/panels.md
description: Add your own content to the page column or the site column.
---

# Panels

A panel is a heading with content that your wiki's script fills. It goes in one of two columns:

* **The [page column](./page-column.md)**, beside the article, for content about the current page, like the built-in **Last modified** and **Contents**.
* **The [site column](./site-column.md)**, below the main menu, for content about the whole wiki, like a list of [recent changes](../customization/recipes.md#show-recent-changes-in-the-site-column).

To add links rather than content, use the [main menu](./site-column.md#customize-the-menu).

## Adding a panel

Register the panel from a script, and fill the body you get back:

```js
mw.hook( 'citizen.panels.register' ).add( function ( data ) {
    var body = data.register( {
        id: 'mygadget-notes',
        label: 'Notes',
        column: 'page',
        placement: 'sticky',
        order: 30
    } );
    // null on pages without the column
    if ( !body ) {
        return;
    }
    body.textContent = 'Notes for this page';
} );
```

Load the script in one of two places:

* **A [gadget](https://www.mediawiki.org/wiki/Extension:Gadgets)**, for a panel on some pages or for some readers. The gadget's settings decide where the panel appears.
* **A site script**, `MediaWiki:Citizen.js`, for a panel on every page that has the column.

The panel appears once the script runs, and pushes down any panel below it. In the page column, use `placement: 'sticky'` with an `order` above `20` to put it after Contents, so Contents doesn't move.

### Troubleshooting

* **It only appears on pages with headings.** It's in the page column, which needs a table of contents.
* **It's missing on narrow screens.** Below the desktop breakpoint, the page column shows only the Contents control.
* **The console warns `citizen.panels.register: …`.** The definition is malformed, or a panel with that id is already on the page.

## Reference

### Panel fields

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | string | Required. Lowercase letters, digits and hyphens, starting with a letter. `lastmod` and `toc` are taken. Prefix it with a name of your own, such as `mygadget-`, so a built-in panel added later can't take it. |
| `label` | string | Required. The heading, as plain text. |
| `column` | string | Optional. `"page"` (default) or `"site"`. |
| `placement` | string | Optional. `"flow"` (default) or `"sticky"`, for the [page column](./page-column.md) only. |
| `order` | number | Optional, default `100`. Sorts the panels in a column. In the page column, Last modified is `10` and Contents is `20`, and flow panels always come before sticky ones, whatever their order. |

Keep sticky panels short: each one takes height from the outline, and a tall one can push past the bottom of the screen.

### JavaScript API

The `citizen.panels.register` hook passes `{ register }`. Your callback runs whether your script loads before or after Citizen's.

`register( definition )` returns:

* The panel's empty body, for you to fill.
* `null`, silently, on pages without the column.
* `null` with a warning through `mw.log.warn` when the definition is invalid or the id is taken.

### Waiting until the panel is seen

The site column is closed until the reader opens it, so a panel there that fetches its content should wait. An [`IntersectionObserver`](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API) on the body tells you when it comes into view, as in the [recent changes recipe](../customization/recipes.md#show-recent-changes-in-the-site-column).

### Filling the body

The site column is only 240px wide on most screens and cuts off what doesn't fit, so put wide content, such as a table, in an element with `overflow-x: auto`.

The body has no padding of its own. Give text or a plain list `padding-inline: var( --space-panel-inset )` to line up with the heading in either column, or use the classes the built-in panels use for button-style rows:

```html
<a class="citizen-panel__link cdx-button cdx-button--fake-button cdx-button--fake-button--enabled cdx-button--weight-quiet" href="/wiki/Special:RecentChanges">
    Show more…
</a>
```

### Removing a panel

There's no unregister call. Remove the panel's root, which is the body's parent:

```js
body.parentElement.remove();
```

### Styling a panel

Target your panel with its modifier class, such as `.citizen-panel--mygadget-notes`. Don't restyle `.citizen-panel__heading` or `.citizen-panel__body` on their own, because every panel uses them.

### Panel markup

```html
<div id="citizen-panel-{id}" class="citizen-panel citizen-panel--{id}" data-order="{order}">
    <div id="citizen-panel-{id}-heading" class="citizen-panel__heading">{label}</div>
    <div class="citizen-panel__body">…</div>
</div>
```

In the page column, flow panels are direct children of `aside.citizen-page-aside`, and sticky panels sit in its `div.citizen-page-aside__sticky`. In the site column, panels are direct children of `div.citizen-site-column__panels`.
