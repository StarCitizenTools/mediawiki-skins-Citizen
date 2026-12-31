---
url: /v4.0/guide/migrating-to-citizen-4.md
description: What changes in Citizen 4 and how to update your wiki for it
---

# Migrating to Citizen 4

Citizen 4 requires MediaWiki 1.47 or later. Wikis on MediaWiki 1.43–1.46 can stay on [Citizen 3.25.2](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/releases/tag/v3.25.2), the last release that supports them.

## What's changing

* **New color token pipeline** — colors are defined as `light-dark()` pairs built from primitive ramps instead of computed channel math. Most existing overrides keep working; see [Migrate your token overrides](#migrate-your-token-overrides).
* **Newer browsers required** — readers need Chrome or Edge 123, Firefox 125, Safari 17.5, or later.
* **Deprecated CSS variables are removed** — see [Deprecated aliases are removed](#deprecated-aliases-are-removed).
* **Pure black mode becomes the Black theme** — the switch is retired in favor of a real theme; see [Pure black mode becomes the Black theme](#pure-black-mode-becomes-the-black-theme).
* **`$wgCitizenThemeDefault` is removed** — set the default theme in `MediaWiki:Citizen-preferences.json` instead; see [Set the default theme on the wiki](#set-the-default-theme-on-the-wiki).
* **The `skins.citizen.commandPalette.registerCommand` hook is removed** — register commands through `citizen.commandPalette.register`; see [Migration from previous API](../features/command-palette.md#migration-from-previous-api).
* **The main menu becomes the site column** — it can stay open beside the page on wide screens, and its classes are renamed; see [The main menu becomes the site column](#the-main-menu-becomes-the-site-column).
* **Panels have one API for both columns** — the `citizen.pageAside.register` hook, `MediaWiki:Citizen-page-aside.json` and the panel classes are renamed; see [Panels have one API for both columns](#panels-have-one-api-for-both-columns).
* **`$wgCitizenEnableDrawerSiteStats` is renamed** to `$wgCitizenEnableSiteColumnStats`; see [Renamed setting and message](#renamed-setting-and-message).
* **Page controls on phones and tablets move to one toolbar** — the contents button and page actions at the bottom of the screen are now the dock; see [The bottom controls become the dock](#the-bottom-controls-become-the-dock).
* **Menus are popovers** — the main menu, the page's "More" and languages menus, and the search, preferences, notifications and user menus in the header, open from real buttons, and the sticky header no longer has copies of the page menus; see [The menus become popovers](#the-menus-become-popovers).
* **Header buttons are in new groups** — `.citizen-header__inner` is gone, and buttons your wiki adds have their own place; see [Header buttons are in new groups](#header-buttons-are-in-new-groups).
* **Menus are no longer `<nav>` elements** — each menu, such as `#p-tb`, is now a `<div>`, so that screen readers list only a few navigation regions. The same goes for the footer's lists, `#footer-places` and `#footer-icons`. Site CSS that names the tag, like `nav#p-tb`, needs to drop it.
* **Collapsible sections use MediaWiki's class on Parsoid pages** — the content of a section is `.mw-collapsible-content` there, and still `.citizen-section-body` on pages rendered with the legacy parser. Site CSS that styles section content needs both.
* **Share icons no longer take image URLs** — use a Codex icon name, an embedded SVG or an uploaded file; see [Share icons from image URLs stop showing](#share-icons-from-image-urls-stop-showing).
* **The web app manifest moves to the REST API** — `api.php?action=appmanifest` is removed; see [The web app manifest moves](#the-web-app-manifest-moves).

## Before you upgrade

While your wiki is still on Citizen 3.25, you can try Citizen 4's changes in your own browser and prepare your customizations ahead of the upgrade. The [Citizen 3.25 version of this guide](https://mwcitizen.skin/v3.25/guide/migrating-to-citizen-4) walks through it. Two things carry over to Citizen 4:

* CSS and JavaScript you guarded with the `citizen-v4` class keep working: every page Citizen 4 renders carries the class for the whole Citizen 4 release, so you can drop the guards at your own pace. The class is removed in Citizen 5. Pages cached in full before the upgrade, by a CDN or MediaWiki's file cache, don't have it until they're purged or expire, so your guarded customizations don't apply on those pages until then.
* `$wgCitizenPreview = 4` does nothing on Citizen 4, so you can remove it from `LocalSettings.php`.

## Migrate your token overrides

Most token names are unchanged — the big shift is **how** values resolve.

### Light and dark are one declaration now

The new pipeline defines colors as `light-dark()` pairs and drives them with `color-scheme`.

The Citizen 3 pattern, which still works:

```css
:root {
    --color-link: #7a3e00;
}

:root.skin-theme-clientpref-night {
    --color-link: #ffb77a;
}

@media ( prefers-color-scheme: dark ) {
    :root.skin-theme-clientpref-os {
        --color-link: #ffb77a;
    }
}
```

The recommended Citizen 4 form — one declaration covers all three modes:

```css
:root {
    --color-link: light-dark( #7a3e00, #ffb77a );
}
```

The `light-dark()` form is also simpler, and it lets custom themes build on the base — a theme sets `color-scheme`, overrides only the colors it changes, and everything else falls back to the right light or dark value.

### Removed tokens

| If you overrode… | To migrate |
| :--- | :--- |
| A text, border, or background token | Nothing — the names are unchanged. |
| A surface token | The names are unchanged, but surface colors no longer carry over to Codex's background colors, which Codex components and some extensions use. To recolor those too, override the [neutral colors](../customization/theming.md#neutral-colors) instead. |
| A color's channel to retune it (e.g. `--color-base-oklch__l`) | Set the color token itself (e.g. `--color-base`). |
| An HSL color fallback (`…-hsl__*`) | Nothing — Citizen 4 drops the HSL fallback, but modern browsers already used the OKLCH colors in Citizen 3. |
| A `--delta-lightness-*` state or surface delta | Set the affected token directly (e.g. `--color-surface-1--hover`). |
| The primary-color hue (`--color-progressive-oklch__h`) | See [Rebranding the primary color](#rebranding-the-primary-color). |
| A deprecated alias | See [Deprecated aliases are removed](#deprecated-aliases-are-removed). |

::: details Full list of removed tokens

Channel key: `__l` lightness, `__c` chroma, `__s` saturation, `__h` hue.

**State and surface deltas:**

* `--delta-lightness-hover-state`
* `--delta-lightness-active-state`
* `--delta-lightness-state-base`
* `--delta-lightness-surface-base`

**OKLCH channels:**

* `--color-base-oklch__c`, `--color-base-oklch__l`
* `--color-disabled-oklch__c`, `--color-disabled-oklch__l`
* `--color-emphasized-oklch__c`, `--color-emphasized-oklch__l`
* `--color-placeholder-oklch__c`, `--color-placeholder-oklch__l`
* `--color-progressive-oklch__c`, `--color-progressive-oklch__l`
* `--color-subtle-oklch__c`, `--color-subtle-oklch__l`
* `--color-surface-0-oklch__c`, `--color-surface-0-oklch__l`
* `--color-surface-1-oklch__c`, `--color-surface-1-oklch__l`
* `--color-surface-2-oklch__c`, `--color-surface-2-oklch__l`
* `--color-surface-3-oklch__c`, `--color-surface-3-oklch__l`
* `--color-surface-4-oklch__c`, `--color-surface-4-oklch__l`
* `--shadow-color-oklch__c`, `--shadow-color-oklch__l`

**HSL channels:**

* `--color-base-hsl__l`, `--color-base-hsl__s`
* `--color-disabled-hsl__l`, `--color-disabled-hsl__s`
* `--color-emphasized-hsl__l`, `--color-emphasized-hsl__s`
* `--color-placeholder-hsl__l`, `--color-placeholder-hsl__s`
* `--color-subtle-hsl__l`, `--color-subtle-hsl__s`
* `--color-surface-0-hsl__l`, `--color-surface-0-hsl__s`
* `--color-surface-1-hsl__l`, `--color-surface-1-hsl__s`
* `--color-surface-2-hsl__l`, `--color-surface-2-hsl__s`
* `--color-surface-3-hsl__l`, `--color-surface-3-hsl__s`
* `--color-surface-4-hsl__l`, `--color-surface-4-hsl__s`
* `--shadow-color-hsl__l`, `--shadow-color-hsl__s`

**Standalone channels:**

* `--background-color-subtle__l`, `--background-color-subtle__s`
* `--color-destructive__h`, `--color-destructive__l`
* `--color-success__h`, `--color-success__l`
* `--color-warning__h`, `--color-warning__l`

:::

### Rebranding the primary color

Move your hue override from `--color-progressive-oklch__h` to `--color-primary-oklch__h`. The value is the same:

```css
/* Citizen 3 */
:root {
    --color-progressive-oklch__h: 150;
}

/* Citizen 4 */
:root {
    --color-primary-oklch__h: 150;
}
```

Reading the hue works the same way: CSS that used `var( --color-progressive-oklch__h )` or one of the HSL channels to build its own colors should read `var( --color-primary-oklch__h )`.

Citizen 4 can tint the neutral surfaces separately from the accent. `--color-neutral-oklch__h` sets their hue and defaults to the primary hue — set it to a different value to decouple the two.

### Deprecated aliases are removed

These names were kept only so older CSS kept working, or were never used. Citizen 4 no longer declares them, so CSS that still reads them gets no value:

| Removed | Use instead |
| :--- | :--- |
| `--color-progressive-oklch__h` | `--color-primary-oklch__h` |
| `--color-progressive-hsl__h`, `--color-progressive-hsl__s`, `--color-progressive-hsl__l` | `--color-primary-oklch__h` |
| `--color-primary__h`, `--color-primary__s`, `--color-primary__l` | `--color-primary-oklch__h` |
| `--font-size-base` | `--font-size-medium` |
| `--line-height` | The value itself, `1.6` |
| `--line-height-xxx-small`, `--line-height-xx-small` | The values themselves, `1.25` and `1.375`. Codex still sets these names, but to other values. |
| `--box-shadow-drop-small`, `--box-shadow-drop-medium`, `--box-shadow-drop-xx-large` | `--box-shadow-small`, `--box-shadow-medium`, `--box-shadow-large` |
| `--color-syntax-grey` | `--color-syntax-gray` |
| `--filter-invert-fixed`, `--filter-invert-primary` | The value itself, `invert( 1 ) hue-rotate( 180deg )`, or `--filter-invert` to invert only in dark themes |

## Pure black mode becomes the Black theme

The pure black switch is now a theme in the theme picker. The switch retires without carry-over — if you had it enabled, pick the [Black theme](../customization/theming.md#themes) in the preferences panel to get the same look.

## Set the default theme on the wiki

`$wgCitizenThemeDefault` is gone, and a wiki that still sets it gets the Automatic theme. Move the value to the `skin-theme` preference's [`default` field](../features/preferences.md#defaults) in `MediaWiki:Citizen-preferences.json`:

```json
{
  "preferences": {
    "skin-theme": {
      "default": "night"
    }
  }
}
```

The JSON uses the theme values, not the old config's words:

| `$wgCitizenThemeDefault` | `default` |
| :--- | :--- |
| `'auto'` | `"os"` |
| `'light'` | `"day"` |
| `'dark'` | `"night"` |
| `'black'` | `"black"` |
| A wiki-defined theme | The same value |

Then remove `$wgCitizenThemeDefault` from `LocalSettings.php`.

## The main menu becomes the site column

The main menu now sits in the [site column](../features/site-column.md), which can stay open beside the page on wide screens. If your site CSS styles the menu, update its selectors:

| Citizen 3 | Citizen 4 |
| :--- | :--- |
| `.citizen-drawer` | `.citizen-site-column` |
| `.citizen-drawer__card` | `.citizen-site-column__card` |
| `.citizen-drawer__header` | `.citizen-site-column__header` |
| `.citizen-drawer__menu` | `.citizen-site-column__menu` |

The column's head shows the wordmark without the logo, so `.citizen-drawer__logo` and `.citizen-drawer__siteinfo` are gone. The site statistics (`.citizen-siteStats`) move to the column's foot, `.citizen-site-column__footer`, where they show the article count and open a list of all the counts.

## Panels have one API for both columns

[Panels](../features/panels.md) can now go in the site column too, so the names that said "page aside" have changed. If your wiki or a gadget adds a panel, update them. The old names do nothing.

| Citizen 3 | Citizen 4 |
| :--- | :--- |
| `citizen.pageAside.register` | `citizen.panels.register` |
| `#citizen-page-aside-{id}` | `#citizen-panel-{id}` |
| `.citizen-page-aside__panel` | `.citizen-panel` |
| `.citizen-page-aside__panel--{id}` | `.citizen-panel--{id}` |
| `.citizen-page-aside__heading` | `.citizen-panel__heading` |
| `.citizen-page-aside__body` | `.citizen-panel__body` |
| `.citizen-page-aside__link` | `.citizen-panel__link` |

`register()` works as before. A panel about the whole wiki, such as recent changes, can move to the site column with `column: 'site'`. The column itself is still `.citizen-page-aside`.

Citizen 4 no longer reads `MediaWiki:Citizen-page-aside.json`, so you can delete it: `register()` adds the panel on its own. Check that the call sets `label`, `placement` and `order`, because the page used to override them. A sticky panel no longer brings the page column to pages without a table of contents.

A gadget that also runs on Citizen 3 can add the same callback to both hooks, because each version fires only its own.

## Renamed setting and message

`$wgCitizenEnableDrawerSiteStats` is now `$wgCitizenEnableSiteColumnStats`. If `LocalSettings.php` sets the old name, rename it: the old name is ignored, so the statistics show.

If your wiki changed the menu button's label, move `MediaWiki:Citizen-drawer-toggle` to `MediaWiki:Citizen-site-column-toggle`.

## The bottom controls become the dock

On phones and tablets, the contents button and the page actions used to be two bars at the bottom of the screen. They're now one toolbar, `.citizen-dock`. If your site CSS moved or styled those bars, update its selectors:

| To style… | Use |
| :--- | :--- |
| The whole toolbar | `.citizen-dock` |
| The contents button | `.citizen-dock__toc` |
| The page actions | `.citizen-dock__end` |

`.citizen-toc` and `.citizen-page-actions` still hold the contents list and the menus the toolbar opens, and on desktop nothing changes.

Readers without JavaScript don't get the toolbar. They find the page actions under the page title and the contents above the article.

Gadgets can use [`mw.util.addPortletLink()`](https://doc.wikimedia.org/mediawiki-core/REL1_47/js/module-mediawiki.util.html#.addPortletLink) to add their own floating controls to MediaWiki's `p-dock-bottom` menu, which Citizen now supports on every screen size:

```js
mw.util.addPortletLink( 'p-dock-bottom', { href: '#feedback', text: 'Feedback' } );
```

## The menus become popovers

The main menu, the page's "More" and languages menus, and the other menus in the header used to be `<details>` elements. The browser now shows them as [popovers](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API). The sticky header had its own copies of the page menus, and its buttons now open the same menus as the page's.

On screens at least 1400px wide, the main menu's button shows it beside the page instead, so there it never matches `:popover-open`.

### Add links to a menu

If a gadget adds links to a menu by finding the menu's elements itself, switch it to MediaWiki's [`mw.util.addPortletLink()`](https://doc.wikimedia.org/mediawiki-core/REL1_47/js/module-mediawiki.util.html#.addPortletLink). It finds the menu by its ID, so it works in every skin and keeps working when Citizen's markup changes:

```js
mw.util.addPortletLink( 'p-cactions', {
  href: mw.util.getUrl( 'Special:Example' ),
  text: 'Example',
  id: 'ca-example'
} );
```

| To add a link to… | Use |
| :--- | :--- |
| "More", under the page's actions | `p-cactions` |
| "More", under the page's tools | `p-tb` |
| The languages menu, on pages that have one | `p-lang` |
| The page's tabs | `p-views` or `p-associated-pages` |
| The user menu | `p-personal` |

To add a whole new group of links, use [`mw.util.addPortlet()`](https://doc.wikimedia.org/mediawiki-core/REL1_47/js/module-mediawiki.util.html#.addPortlet). Citizen makes it look like its own groups when its `selectorHint` is `#p-cactions`, `#p-tb`, `#p-lang`, `#p-personal` or a group in the main menu, such as `#p-navigation`. In the user menu, only screen readers get the label.

New groups are not supported beside the page's tabs or `p-dock-bottom`. Add single links there instead.

### Update selectors

Only site CSS, and gadgets that open or close the menus, need the new selectors:

| Before | Now |
| --- | --- |
| `.citizen-page-actions .citizen-dropdown-summary` | `.citizen-page-actions [popovertarget]` |
| `.citizen-page-languages .citizen-dropdown-summary` | `.citizen-languages-button` |
| `.citizen-drawer .citizen-dropdown-summary` | `.citizen-site-column > button` |
| `.citizen-userMenu .citizen-dropdown-summary` | `.citizen-userMenu [popovertarget]` |
| `#citizen-preferences-details` | `.citizen-preferences-dropdown [popovertarget]` |
| `#citizen-notifications-details` | `.citizen-notifications-button` |
| `#citizen-search-details`, `#citizen-search-summary` | `#citizen-search-button` |
| `.citizen-dropdown-details[open] + .citizen-menu__card` | `.citizen-menu__card:popover-open` |
| `.citizen-dropdown` | `.citizen-header__item`, `.citizen-page-actions__item` or `.citizen-toc` |
| `.citizen-page-actions__tabs .cdx-button` | `.citizen-page-actions__tabs a` |
| `#citizen-sticky-header-more`, `#citizen-sticky-header-languages` | `.citizen-sticky-header [popovertarget]` |

An open menu is drawn above everything else on the page, whatever its `z-index`.

## Header buttons are in new groups

The header no longer has the `.citizen-header__inner` wrapper. Its buttons are now in three groups:

| Group | Holds |
| :--- | :--- |
| `.citizen-header__start` | The search and menu buttons |
| `.citizen-header__extra` | Nothing: it's for [your wiki's own buttons](../customization/recipes.md#add-a-button-to-the-header) |
| `.citizen-header__end` | The preferences, notifications and user menu buttons |

If a script on your wiki adds a button to the header, such as a Discord link, add it to `.citizen-header__extra`. Scripts that put one after `.citizen-drawer` no longer add anything, because the [main menu was renamed](#the-main-menu-becomes-the-site-column).

## Share icons from image URLs stop showing

In `MediaWiki:Citizen-share-services.json`, a service's `icon` now takes only a [Codex icon](../features/share.md#icons) name or an embedded SVG data URI. An image URL, on your wiki or another site, draws nothing, and so does any value wrapped in `url()`.

For each such service, upload the image and add a `file` field with its filename. Citizen uses `file` whenever `icon` isn't one of the supported values, so you can leave the old `icon` in place, though removing it keeps the page tidy.

## The web app manifest moves

Citizen now serves the [web app manifest](../features/progressive-web-app.md) at `rest.php/citizen/v0/manifest`. If `$wgCitizenManifestOptions` or `$wgLogos` has relative addresses, such as `images/icon.png`, change them to start with `/` or `https://`, or browsers will look for them in the wrong place.
