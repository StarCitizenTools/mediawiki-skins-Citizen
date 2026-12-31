---
url: /v4.0/changelogs.md
description: Changelogs of all Citizen stable releases.
---

# Changelogs

Changelogs of all Citizen stable releases, which are also available [on GitHub](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/releases).

Upgrading across several releases? Check the [cache status](/guide/upgrading#start-with-the-release-cache-status) of each one on the way.

## [4.0.0](/changelogs/v4.0.0)  {#latest}

Dec 31, 2026

> ⚠️ **Before you upgrade:** Citizen 4 needs MediaWiki 1.47 or later and changes classes, settings and hooks that site CSS and gadgets may use. Read [Migrating to Citizen 4](https://mwcitizen.skin/guide/migrating-to-citizen-4) first. If your wiki runs MediaWiki 1.43–1.46, stay on [v3.25.2](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/releases/tag/v3.25.2).

> 🧩 **Cache status:** purge required — pages cached by Citizen 3 don't match the new styles, so [clear the cache](https://mwcitizen.skin/guide/upgrading#clearing-the-old-cache) after upgrading.

### Highlights

* 🎨 **Make your own themes**
  Wikis can now [add their own themes](https://mwcitizen.skin/customization/theming#creating-a-theme) with a few lines of CSS, and readers pick them in the preferences panel right next to the built-in ones. The new color system fills in the rest, so a theme only sets the colors it wants to change.
* 🧭 **A main menu you can pin and nest**
  Pin the main menu beside the page on wide screens, and it stays there as you browse. Menu groups can now open into nested groups, items can have icons, and the page you're on is highlighted.
* 🔌 **Extensions that match your theme**
  Styles for more than 30 extensions have been updated, including VisualEditor, CodeMirror, Semantic MediaWiki, Cargo, Translate and Wikibase. Most of the changes make them readable in dark themes, including Black and themes your wiki adds.
* 🧩 **For site admins and gadget developers: the site column**
  The pinned menu lives in a new [site column](https://mwcitizen.skin/features/site-column) that you can make your own. Build the menu in `MediaWiki:Citizen-main-menu.json`, and add [panels](https://mwcitizen.skin/features/panels) below it, such as a list of recent changes.

### Changelog

#### ⚠ BREAKING CHANGES

The [migration guide](https://mwcitizen.skin/guide/migrating-to-citizen-4) covers each of these, with old and new names side by side.

##### Requirements

* **MediaWiki 1.47 or later is required.** Wikis on MediaWiki 1.43–1.46 should stay on [Citizen 3.25.2](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/releases/tag/v3.25.2). (by [@alistair3149](https://github.com/alistair3149)) [`e228b3b`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/e228b3b5e73e6a9b8fd6cf5ce90769118750c4a3)
* **Newer browsers are required:** Chrome or Edge 123, Firefox 125, Safari 17.5, or later. (by [@alistair3149](https://github.com/alistair3149)) [`d521170`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/d521170ea9fb4610d6ed9e26fe48d63e542d6c96), [`f9027c6`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/f9027c6db51f3fc84588befa55967fef4ab17fce)

##### Configuration and on-wiki pages

* `$wgCitizenThemeDefault` is removed. [Set the default theme](https://mwcitizen.skin/guide/migrating-to-citizen-4#set-the-default-theme-on-the-wiki) in `MediaWiki:Citizen-preferences.json` instead. (by [@alistair3149](https://github.com/alistair3149)) [`08fc997`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/08fc9972c44d616df38507dad51e24703d6ba13f)
* `$wgCitizenEnableDrawerSiteStats` is now `$wgCitizenEnableSiteColumnStats`, and `MediaWiki:Citizen-drawer-toggle` is now `MediaWiki:Citizen-site-column-toggle`. [Rename both](https://mwcitizen.skin/guide/migrating-to-citizen-4#renamed-setting-and-message). (by [@alistair3149](https://github.com/alistair3149)) [`70db49e`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/70db49e2bc67de50901ade9332d2a053ba6c1a79)
* [Share icons](https://mwcitizen.skin/guide/migrating-to-citizen-4#share-icons-from-image-urls-stop-showing) in `MediaWiki:Citizen-share-services.json` no longer take image URLs. Use a Codex icon name, an embedded SVG or an uploaded file. (by [@alistair3149](https://github.com/alistair3149)) [`87c80d4`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/87c80d4d82af8da0b5eccc599cd88f734ea6079a)
* [The web app manifest](https://mwcitizen.skin/guide/migrating-to-citizen-4#the-web-app-manifest-moves) moves from `api.php?action=appmanifest` to `rest.php/citizen/v0/manifest`. Relative addresses in `$wgCitizenManifestOptions` and `$wgLogos` need to start with `/` or `https://`. (by [@alistair3149](https://github.com/alistair3149)) [`04e39a8`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/04e39a8fb66b8ad0bd294ec755c2987e8953ead1)

##### Colors and CSS variables

* The Citizen 3 color pipeline is gone. [Overrides of color channels and lightness deltas](https://mwcitizen.skin/guide/migrating-to-citizen-4#migrate-your-token-overrides) no longer apply. (by [@alistair3149](https://github.com/alistair3149)) [`d521170`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/d521170ea9fb4610d6ed9e26fe48d63e542d6c96)
* [Deprecated CSS variables](https://mwcitizen.skin/guide/migrating-to-citizen-4#deprecated-aliases-are-removed) are removed. (by [@alistair3149](https://github.com/alistair3149)) [`5a97678`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/5a97678e6c0ad45917932e07e9f9c6bbe2b64d85)
* [Pure black mode](https://mwcitizen.skin/guide/migrating-to-citizen-4#pure-black-mode-becomes-the-black-theme) is replaced by the Black theme. Readers who had it on get the Dark theme until they pick Black. (by [@alistair3149](https://github.com/alistair3149)) [`d521170`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/d521170ea9fb4610d6ed9e26fe48d63e542d6c96)

##### Hooks

* `skins.citizen.commandPalette.registerCommand` is removed. Use [`citizen.commandPalette.register`](https://mwcitizen.skin/features/command-palette#migration-from-previous-api). (by [@alistair3149](https://github.com/alistair3149)) [`62c09f9`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/62c09f9c1f17af752cfb398ec80c084975bc2c00)
* `citizen.pageAside.register` is now [`citizen.panels.register`](https://mwcitizen.skin/guide/migrating-to-citizen-4#panels-have-one-api-for-both-columns), and `MediaWiki:Citizen-page-aside.json` is no longer read. (by [@alistair3149](https://github.com/alistair3149)) [`17d69a4`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/17d69a4da659e33dfa87bb4e53b50deeacdb7c61)

##### Markup, for site CSS and gadgets

* [The main menu](https://mwcitizen.skin/guide/migrating-to-citizen-4#the-main-menu-becomes-the-site-column) is now the site column: `.citizen-drawer` and its elements become `.citizen-site-column`. (by [@alistair3149](https://github.com/alistair3149)) [`cdf043a`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/cdf043a11a602af053e7c1c581d8e686265c64ef)
* [Menus are popovers](https://mwcitizen.skin/guide/migrating-to-citizen-4#the-menus-become-popovers) opened by buttons. `.citizen-dropdown`, `.citizen-dropdown-details` and `.citizen-dropdown-summary` are gone, and so are the sticky header's copies of the page menus. (by [@alistair3149](https://github.com/alistair3149)) [`64776e5`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/64776e52fc94f60872f45c65f007c5e20c483129), [`854e794`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/854e794eacc2fdd158a0a8eb7759357b743e9dfa), [`a075e81`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/a075e81c917cd058af84b119730b683b2c4e61e6), [`4b9097b`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/4b9097bb6726cf72af298be412470e75402f80d9)
* [The bottom controls](https://mwcitizen.skin/guide/migrating-to-citizen-4#the-bottom-controls-become-the-dock) on phones and tablets are now `.citizen-dock`. Readers without JavaScript get the controls in the page instead. (by [@alistair3149](https://github.com/alistair3149)) [`c27fe0e`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c27fe0ec4b337eebb8561fc5f7b76ae4782aac2b)
* [Header buttons](https://mwcitizen.skin/guide/migrating-to-citizen-4#header-buttons-are-in-new-groups) are in new groups and `.citizen-header__inner` is gone. Add your own buttons to `.citizen-header__extra`. (by [@alistair3149](https://github.com/alistair3149)) [`99dd4d0`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/99dd4d0c52e4844436bd292bd9abacb7f54a8ac6)
* Panels use `.citizen-panel` classes instead of `.citizen-page-aside__panel`. (by [@alistair3149](https://github.com/alistair3149)) [`17d69a4`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/17d69a4da659e33dfa87bb4e53b50deeacdb7c61)
* Page tabs no longer have `cdx-button` classes. Use `.citizen-page-actions__tabs a`. (by [@alistair3149](https://github.com/alistair3149)) [`00adb91`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/00adb91c34fa07a5f712c1a095ef2a36784a382d)
* Collapsible sections on pages rendered with Parsoid use MediaWiki's `.mw-collapsible-content` instead of `.citizen-section-body`. Pages rendered with the legacy parser keep the old class. (by [@alistair3149](https://github.com/alistair3149)) [`5e94126`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/5e94126d6b09fdb977395af4b0e9ff886a265c9c)
* Menus such as `#p-tb`, and the footer lists `#footer-places` and `#footer-icons`, are `div` elements instead of `nav`. (by [@alistair3149](https://github.com/alistair3149)) [`898d8f4`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/898d8f404debc60f7f49d9c97e728f15c7c2d51e), [`8a822a7`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/8a822a7feb236fc67f363fac5192a0f3c3463ba0)

#### Features

##### Colors and themes

* Make the new colors and the Light, Dark, Black and Automatic themes the default. (by [@alistair3149](https://github.com/alistair3149)) [`d521170`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/d521170ea9fb4610d6ed9e26fe48d63e542d6c96)
* Let wikis add their own themes to the theme picker. (by [@alistair3149](https://github.com/alistair3149)) [`d521170`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/d521170ea9fb4610d6ed9e26fe48d63e542d6c96)
* Follow the active theme in Codex's nine color options. (by [@alistair3149](https://github.com/alistair3149)) [`c1a8fb4`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c1a8fb48bcb5c61165e90620fffd0b2857e7d20e)
* Change the light page background on its own with `--color-neutral-0`. (by [@alistair3149](https://github.com/alistair3149)) [`1024285`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/1024285e98aa4e2d80ba7d234cbcad26e4563ea1)

##### Site column

* Keep the main menu open beside the page on wide screens. (by [@alistair3149](https://github.com/alistair3149)) [`cdf043a`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/cdf043a11a602af053e7c1c581d8e686265c64ef)
* Build the main menu from `MediaWiki:Citizen-main-menu.json`, with groups up to three levels deep. (by [@alistair3149](https://github.com/alistair3149)) [`363841f`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/363841f7d40a71ef1ca39ad1eb4fb69518c9a5dd), [`0a3431f`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/0a3431f0e74715a7a5a4151daf916f7d957c1e8e), [`cd04f5d`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/cd04f5d3306e604392edc84d6ed8a10c3fab147c)
* Show an icon beside each main menu item. (by [@alistair3149](https://github.com/alistair3149)) [`59d606f`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/59d606f8f2c4031ebf903997731d471d7c9526ec)
* Highlight the current page in the main menu. (by [@alistair3149](https://github.com/alistair3149)) [`e2b6f35`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/e2b6f359806ff74d4187a4615da2e65cbfe41ffc)
* Add your own panels below the main menu, such as a list of recent changes. (by [@alistair3149](https://github.com/alistair3149)) [`17d69a4`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/17d69a4da659e33dfa87bb4e53b50deeacdb7c61)
* Open the main menu as a card beside the header on phones. (by [@alistair3149](https://github.com/alistair3149)) [`91c9aeb`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/91c9aeba0fc514ea9c9e2837e7a0a1d884bee54e)

##### Phones and tablets

* Put the contents, page actions and back to top buttons in one toolbar, the dock. Gadgets can add their own buttons to it. (by [@alistair3149](https://github.com/alistair3149)) [`c27fe0e`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c27fe0ec4b337eebb8561fc5f7b76ae4782aac2b), [`f9027c6`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/f9027c6db51f3fc84588befa55967fef4ab17fce)
* Show a back to top button on pages without a table of contents. (by [@daisy40](https://github.com/daisy40)) [`9e5306b`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/9e5306b59792b4900382fe9862bcb59c5c29054a)
* Close the command palette with a back arrow on touch screens. (by [@alistair3149](https://github.com/alistair3149)) [`6b5ba48`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/6b5ba48b19a5a8ed77ab500da9f075a5a9e7a2fd)

##### Header, menus and page tools

* Open every menu as a native popover, so menus no longer get cut off or covered. (by [@alistair3149](https://github.com/alistair3149)) [`f9027c6`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/f9027c6db51f3fc84588befa55967fef4ab17fce), [`64776e5`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/64776e52fc94f60872f45c65f007c5e20c483129), [`854e794`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/854e794eacc2fdd158a0a8eb7759357b743e9dfa), [`a075e81`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/a075e81c917cd058af84b119730b683b2c4e61e6)
* Give every menu the same spacing. (by [@alistair3149](https://github.com/alistair3149)) [`c7c9760`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c7c976050dddb913dfdc54b613808966d7ebc8ad)
* Make link groups added by gadgets look like the other menus. (by [@alistair3149](https://github.com/alistair3149)) [`4e2a244`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/4e2a24486a43434cc709cfc7a5b8d153996e54fd)
* Put Log in and Create account first in the menu for logged-out readers. (by [@alistair3149](https://github.com/alistair3149)) [`2b5a52c`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/2b5a52ced3dcfd79b558a2cf94c09f27674559a6)
* Show history and discussion as icon buttons on desktop. (by [@alistair3149](https://github.com/alistair3149)) [`bb09244`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/bb0924483b21bce792edd64f7fbda3d6d2f4cd5e)
* Add a place in the header for a wiki's own buttons. (by [@alistair3149](https://github.com/alistair3149)) [`99dd4d0`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/99dd4d0c52e4844436bd292bd9abacb7f54a8ac6)
* Line up the header's logo with the sticky header. (by [@alistair3149](https://github.com/alistair3149)) [`e92a5b7`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/e92a5b776def6cc94d09e977437b1bc86f6011f0)
* Keep the search icon when search is open. (by [@alistair3149](https://github.com/alistair3149)) [`706a976`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/706a976495e6e7a6e74ceee34c71effd279d45ae)

##### Accessibility

* Show tooltips with keyboard shortcuts on icon-only buttons, on hover and on keyboard focus. (by [@alistair3149](https://github.com/alistair3149)) [`536c4cc`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/536c4cc189ddc073b81ab04fefdd974b14ffd390), [`ce51ed7`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/ce51ed790e7f23e673dfaad3f8ee84b98d056510)
* Announce fewer navigation regions to screen readers. (by [@alistair3149](https://github.com/alistair3149)) [`898d8f4`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/898d8f404debc60f7f49d9c97e728f15c7c2d51e), [`8a822a7`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/8a822a7feb236fc67f363fac5192a0f3c3463ba0)

##### Sharing and web app

* Use any Codex icon for a share service. (by [@alistair3149](https://github.com/alistair3149)) [`b2cfd72`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/b2cfd72984ff8d1005ae0b9bba7fa294b5eb394d)
* Set any web app manifest member in `$wgCitizenManifestOptions`. (by [@alistair3149](https://github.com/alistair3149)) [`04e39a8`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/04e39a8fb66b8ad0bd294ec755c2987e8953ead1)

##### Other changes

* Call the column beside the article the page column. (by [@alistair3149](https://github.com/alistair3149)) [`b522111`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/b522111f2021cb65ca56534f2d5acf595d2377e2)
* Drop the styles for Structured Discussions (Flow), which is no longer maintained. (by [@alistair3149](https://github.com/alistair3149)) [`aaf2eee`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/aaf2eee0c1bcada2daae2e859797d7a48c284f05)

#### Bug Fixes

##### Dark themes

* Apply the dark styles of MediaWiki and extensions in every dark theme, including Black and themes a wiki defines. (by [@alistair3149](https://github.com/alistair3149)) [`e12ad77`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/e12ad77000e06a5e6382919a5ed100d8c9135d66), [`34f3f64`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/34f3f64cf40c89899e0e9ea2f9bfe44808118581)
* Keep selected text, and text on blue and red backgrounds, readable. (by [@alistair3149](https://github.com/alistair3149)) [`e4d98b7`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/e4d98b725a2313a1f788f1416eaa252da03bc5db), [`12134ea`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/12134ea310d83dba1d79989fe8446235a0ba9921), [`23e66c4`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/23e66c41ce4582f96f57bd6e1312d87dca35dece)
* Make date pickers readable. (by [@alistair3149](https://github.com/alistair3149)) [`0d7a784`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/0d7a784b7d62cea8a3e8651689aeac5138814a62), [`23f0dbe`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/23f0dbef83c4cca21e25f909626221883a5e8b54)
* Make highlighted changes readable in recent changes. (by [@alistair3149](https://github.com/alistair3149)) [`7e21c89`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/7e21c89d995f1ea1af7b38da2b74fefaf5ac3260), [`8863519`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/8863519ce89f147adef2b5086a4ae30d29972d09)
* Keep the image size buttons on file pages readable. (by [@alistair3149](https://github.com/alistair3149)) [`19daed9`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/19daed93db2b1f6e202c19db9cb86f7f48f1786a)
* Improve the contrast of broken file links and the Save changes button. (by [@daisy40](https://github.com/daisy40)) [`8df50ec`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/8df50ec3aab0edb9eedeb3ad693948d0d4f8475a), [`48c7f91`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/48c7f914f50132bea39a5ef7af218c526613915f)
* Make image dimming work in dark themes that a wiki defines. (by [@alistair3149](https://github.com/alistair3149)) [`5e656b6`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/5e656b68405a272e1a40ef3fcbf5eed5d48fcebb)
* Invert images marked with `skin-invert-image`. (by [@alistair3149](https://github.com/alistair3149)) [`4470ac2`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/4470ac2adf1ee659d460a8f381875f421451ff90)

##### Command palette

* Make category mode work on wikis where Category is translated. (by [@daisy40](https://github.com/daisy40)) [`7fd13e6`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/7fd13e6ceaa9f2af2904c38ad0e8bddc76308d6e)
* Search every category member when filtering. (by [@JayChauhan2](https://github.com/JayChauhan2) and [@alistair3149](https://github.com/alistair3149)) [`bcfd8e0`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/bcfd8e008531e04762d256b65faf3da946e43e6f)
* Show metadata for Wikimedia Commons files in file mode. (by [@akysil](https://github.com/akysil) and [@alistair3149](https://github.com/alistair3149)) [`ec8d6f9`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/ec8d6f9dd78638b14f932e10e443dba8761f7b37)
* Stop the last image flashing when leaving file mode. (by [@daisy40](https://github.com/daisy40)) [`8457ff6`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/8457ff695a48f9d76440158552dec6adb60cad59)
* Keep edit size changes correct when filtering history. (by [@daisy40](https://github.com/daisy40)) [`6f4579d`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/6f4579d3cf89d0569155cdd6345441c5862af21e)
* Stop showing "undefined" for hidden editors in history. (by [@daisy40](https://github.com/daisy40)) [`c0b1f05`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c0b1f05a5874a0c01a82b2dba38e9e7aaef39975)
* Show the group name when a user group has no message. (by [@daisy40](https://github.com/daisy40)) [`ce75d75`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/ce75d75753011ad8370f8bfaf8d49bb4e6491372)
* Stop unrelated actions from matching a search. (by [@daisy40](https://github.com/daisy40)) [`bb727bb`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/bb727bb04cffed3513bb5c3832baa6016aa93b88)
* Clear the input when the back button leaves a mode. (by [@BylerTeard](https://github.com/BylerTeard)) [`ee10305`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/ee10305f626029560413ee5af8b0cb8f07556602)
* Leave action buttons when hovering another row. (by [@daisy40](https://github.com/daisy40)) [`eb98fea`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/eb98feae3f2ad4d300003b5fdadc40fd05505eeb)
* Keep the current tab on modified clicks of action links. (by [@daisy40](https://github.com/daisy40)) [`611471d`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/611471d061a0b33f0b98ececb6aab7d7c06e695e)
* Keep highlighted user actions from covering the edit count. (by [@muhammadsubhan1212](https://github.com/muhammadsubhan1212) and [@alistair3149](https://github.com/alistair3149)) [`92835b8`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/92835b8c17b314de3e87643793835166f7ef919d)
* Close gaps in the corners of the gallery focus ring. (by [@daisy40](https://github.com/daisy40)) [`4e2b04e`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/4e2b04ef847bd8cf655a74a0b534b977857480f7)
* Hide the empty footer on touch screens. (by [@alistair3149](https://github.com/alistair3149)) [`c1d2fa2`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c1d2fa235ba76da0f2fc5f177f49f044b34d4a97)
* Hide the palette when printing. (by [@daisy40](https://github.com/daisy40)) [`f2f3418`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/f2f3418f74c9801f6d205bffdbde1ea0e3d1b8b0)
* Stop leaking item data into HTML attributes. (by [@daisy40](https://github.com/daisy40)) [`0fc9d1d`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/0fc9d1d4760c95a9ab2a27f26dbfa70ee085391d)

##### Menus, header and page tools

* Let readers turn off the slash shortcut for search. (by [@BylerTeard](https://github.com/BylerTeard)) [`28058f3`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/28058f3951f0f318189cc7552f6efd0d34dd57c1)
* Hide the preferences button when preferences are turned off. (by [@alistair3149](https://github.com/alistair3149)) [`3eb61db`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/3eb61db37cfa6c8dc027534c6e275e9aeb5b0dee)
* Keep the preferences panel working when an override names a removed preference. (by [@alistair3149](https://github.com/alistair3149)) [`9110a50`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/9110a50b655a89e961f3636c095caad1856b2c79)
* Keep the "More" menu when the toolbox is first in the sidebar. (by [@alistair3149](https://github.com/alistair3149)) [`40f94f7`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/40f94f799b9ec22a42ec980886aeaded5786b755)
* Keep a menu open while using MediaWiki's watchlist popover. (by [@BylerTeard](https://github.com/BylerTeard) and [@alistair3149](https://github.com/alistair3149)) [`c49d730`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c49d730c15f06eb72162462b940c4aea7260c609), [`b4b202b`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/b4b202b3e29a53bab2c892d0a8238e4c5d227590), [`23ef722`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/23ef722526105a5822060802e89109c13ab952ff)
* Show only "Unwatch" after watching a page from the menu. (by [@alistair3149](https://github.com/alistair3149)) [`0f60aae`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/0f60aae51cf5d7bff0dd0f8f4d10b8bcdde494dc)
* Return focus to the button when Escape closes a menu. (by [@daisy40](https://github.com/daisy40)) [`955078b`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/955078baf333c2bcaee757214bc6366c2b362fd6)
* Keep menus on the screen on phones with a notch or large text. (by [@alistair3149](https://github.com/alistair3149)) [`a342e6f`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/a342e6f98f0d1a47006da33c7d06ae974f321478)
* Make tabs added by gadgets look like the other page tabs. (by [@alistair3149](https://github.com/alistair3149)) [`00adb91`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/00adb91c34fa07a5f712c1a095ef2a36784a382d)
* Make page width follow the width preference on pages without a page column. (by [@daisy40](https://github.com/daisy40)) [`11ba567`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/11ba5678baf8ae44d9e05f41ec4562045f46dd67)

##### Table of contents

* Keep the current section up to date while scrolling. (by [@alistair3149](https://github.com/alistair3149)) [`d060008`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/d0600087ab18eb3456198f6cd1f61d5f1aa3f4f2)
* Keep the contents button clear of page actions on narrow screens. (by [@akysil](https://github.com/akysil) and [@alistair3149](https://github.com/alistair3149)) [`991a499`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/991a499bd461074b849a4eee66812bd31113aad6)

##### Screen readers and keyboard

* Name the header buttons after what they open. (by [@alistair3149](https://github.com/alistair3149)) [`f38b190`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/f38b190d21438fd144561f958ddffe40b2196481)
* Name the contents button after the section it shows. (by [@alistair3149](https://github.com/alistair3149)) [`0ea6b90`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/0ea6b90b3e1484edff0135f6aafb3578dfbf7e33)
* Translate the label of the appearance menu. (by [@BylerTeard](https://github.com/BylerTeard)) [`cc8299a`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/cc8299a4b1584f3f5027b3da83a87acde4e3db02)
* Stop saying the notifications settings link twice. (by [@alistair3149](https://github.com/alistair3149)) [`e7da098`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/e7da0987d9f16cb26db7f83f64062665b5ffd3b7)
* Stop Tab from moving into the sticky header's menus. (by [@alistair3149](https://github.com/alistair3149)) [`481e1a8`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/481e1a828d7e37f45e4a56be8d5af2251a428f47)

##### Page content

* Stop large images from running off small screens. (by [@alistair3149](https://github.com/alistair3149)) [`2971f78`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/2971f78fa0dfd0b5649d382d4c987d5feb9df129)
* Place images set to "none" correctly, also inside centered content. (by [@alistair3149](https://github.com/alistair3149)) [`5dfbc51`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/5dfbc516acb4ba3ad8eacff3a495446f17311235), [`afbcd3e`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/afbcd3e3233753b6bc61c7ef73c27ee7d55df472)
* Keep the broken file border around multi-line names. (by [@daisy40](https://github.com/daisy40)) [`dcf8855`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/dcf885551c15b83948d03b70c97b8768afd749ce)
* Keep floated tables and boxes at the right distance from the text, and stop them jumping while the page loads. (by [@alistair3149](https://github.com/alistair3149)) [`cb867d6`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/cb867d6aa5adae3bbfb77256c411919dff529090), [`8236d75`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/8236d75b0f3440f86b3b56ca94f8d048ccc062d9), [`c895f89`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c895f8972e4329fce0e301c28796e21e10567d2a), [`0db995c`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/0db995c715b987d3125eea585a64bd9ddb224fcd)
* Wrap long words in page titles and headings. (by [@alistair3149](https://github.com/alistair3149)) [`81a0236`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/81a023627e3887873c5b0bc5b79c909197394dbe)
* Stop mobile browsers from enlarging text in wide tables. (by [@daisy40](https://github.com/daisy40)) [`4814753`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/48147538b758ddf0ae09c6d1fcb83c9c7af9af91)
* Show the number of numbered external links. (by [@alistair3149](https://github.com/alistair3149)) [`46dcbd4`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/46dcbd419609f1e84a71caa5b1af414c973a400c)
* Make text jump less on phones when the web font loads. (by [@alistair3149](https://github.com/alistair3149)) [`6a54be1`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/6a54be1fdb755ca6eea7787c4e1db83f43af4501)

##### Printing

* Always print in light mode. (by [@daisy40](https://github.com/daisy40) and [@alistair3149](https://github.com/alistair3149)) [`7e2d808`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/7e2d808af41935151b82b3bc6f2891c305a9fa29)
* Print collapsed sections, the last edit, credits and copyright, and break pages in better places. (by [@alistair3149](https://github.com/alistair3149)) [`b87da3c`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/b87da3c7b2283663002a79e024316a36ad03b548)
* Wrap long words in lists. (by [@alistair3149](https://github.com/alistair3149)) [`4db9ef9`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/4db9ef9b8185eff5be61d8b9d34fd2f33c5dd449)

##### Other pages and features

* Center the login and sign-up forms again. (by [@alistair3149](https://github.com/alistair3149)) [`24a3483`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/24a3483e85f9711b084476f2aacd2f7195072083)
* Stop styling an ordinary page called "Main\_Page" as the main page. (by [@daisy40](https://github.com/daisy40)) [`6506027`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/650602709cc1a0d4158d65a3d6ad313e1ceffe75)
* Keep long metadata values on file pages inside the content column. (by [@daisy40](https://github.com/daisy40)) [`bc795b7`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/bc795b7b335be97246a51df6a673c54e14f78b88)
* Show a pointer cursor on the metadata toggle on file pages. (by [@daisy40](https://github.com/daisy40)) [`5980b23`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/5980b2393733a6509ba9adf87cbae8f5e71efb8c)
* Change the color of search type tabs on hover. (by [@alistair3149](https://github.com/alistair3149)) [`03f4b47`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/03f4b47749e29f5dbe67e221839b8faab8fe0519)
* Style the change links in MediaWiki 1.47's change lists again. (by [@SomeMWDev](https://github.com/SomeMWDev)) [`15559ad`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/15559ad71c21e53cbc3d9fb4056fc857729f26aa)
* Remove extra space above lists in page info. (by [@daisy40](https://github.com/daisy40) and [@alistair3149](https://github.com/alistair3149)) [`5e6a354`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/5e6a35448ce781f19944c1f9380f9a555e88bd2e)
* Remove the empty space at the top of the Special:Interwiki legend. (by [@akysil](https://github.com/akysil)) [`a362844`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/a36284411ca9e71de65ded35009a1961ebfe0595)
* Label the parser note in the footer. (by [@alistair3149](https://github.com/alistair3149)) [`be1d42d`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/be1d42dc38a0c18e855617befeadf1db74da48ee)
* Show the anniversary cake again, and on the right days. (by [@daisy40](https://github.com/daisy40)) [`153e636`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/153e63693a72a4c6831584b4925406182837ab48), [`ce8ae60`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/ce8ae60cf34e3e1e34ed26fa1288e9ae0f96fe3b)
* Show the loading bar only in the installed app. (by [@akysil](https://github.com/akysil) and [@alistair3149](https://github.com/alistair3149)) [`bd6e7ec`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/bd6e7ece77ce009760a4926a2f083c79176e91a7)
* Stop preloading Special pages whose namespace has a space in its name. (by [@daisy40](https://github.com/daisy40)) [`9d0f646`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/9d0f6466a2394f69e9ad9025b776edae9a95c080)
* Let wiki CSS override layout properties reliably. (by [@alistair3149](https://github.com/alistair3149)) [`9e8f57a`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/9e8f57a7e8c32827785760d967f50ff6410652b3)
* Use Citizen's corners and fonts in more of the interface. (by [@alistair3149](https://github.com/alistair3149)) [`ed806dd`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/ed806ddf2034c028edef692ed10f0ccd85093e7e)

##### Extensions

* **Article Feedback Tool:** Make feedback pages readable in dark mode. (by [@alistair3149](https://github.com/alistair3149)) [`9d6c8b3`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/9d6c8b343f5b18498ccdf1d1e75baca4306a285a)
* **Capiunto:** Line up an infobox inside another infobox. (by [@alistair3149](https://github.com/alistair3149)) [`391f030`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/391f030559322f80a8315a980f337e27b8a2eef5)
* **Cargo:** Make Special:Drilldown and more displays readable in dark mode. (by [@alistair3149](https://github.com/alistair3149)) [`1ba846a`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/1ba846a5a5c46b160da864b882f0ace58174fbb6), [`18f6256`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/18f625669b2812f53f38cbb9c596f181b1df5902)
* **CodeEditor:** Make the find panel's close button visible in dark themes. (by [@alistair3149](https://github.com/alistair3149)) [`0dc4359`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/0dc43593ee388de63723ca4a540d209cdd75cfb3)
* **CodeMirror:** Make highlighted code readable in every dark theme. (by [@alistair3149](https://github.com/alistair3149)) [`6dca389`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/6dca389e0c7acffb1ef9eb089e6c8b145b2acd73)
* **DataMaps:** Make map buttons and labels readable. (by [@alistair3149](https://github.com/alistair3149)) [`340ee5e`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/340ee5e84fd6cc127a7264fc8fa1c40aa182d075)
* **DiscussionTools:** Show the subscribe button as an icon again. (by [@alistair3149](https://github.com/alistair3149)) [`13b14f4`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/13b14f48f184362d37491071c461b29263573daa)
* **Echo:** Make hovered notifications readable in every dark theme. (by [@alistair3149](https://github.com/alistair3149)) [`d3bda30`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/d3bda30fc824d6a1eebe5ea8fd733a62234789e2)
* **FlaggedRevs:** Line up the review form with the article. (by [@alistair3149](https://github.com/alistair3149)) [`9f5f0ed`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/9f5f0edd0a0a8c417ae0af8059c08cb444ef5bb9)
* **Kartographer and Maps:** Make maps readable in every theme. (by [@alistair3149](https://github.com/alistair3149)) [`71522f1`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/71522f1e52adf844717319d4babd4f543548ea30)
* **Lingo:** Make glossary terms easier to see in dark mode. (by [@alistair3149](https://github.com/alistair3149)) [`eefc704`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/eefc70468175ae4c16f48ce7a265b2549009976a)
* **MediaSearch:** Make the icons in the file details easier to see. (by [@alistair3149](https://github.com/alistair3149)) [`827e0c8`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/827e0c82fcb7c0d36d8cba48630429a84398acc7)
* **MsUpload:** Make the file name field readable in dark themes. (by [@alistair3149](https://github.com/alistair3149)) [`4549b03`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/4549b03ff46d1f483afc517c64905ff03b423833)
* **MultimediaViewer:** Match the arrow of the dialogs to their background. (by [@alistair3149](https://github.com/alistair3149)) [`5842e37`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/5842e375fcad532751bd2a5493db85daf3ae7cf8)
* **OAuth:** Keep the status icons inside their circle, and make links to disabled apps easier to read. (by [@alistair3149](https://github.com/alistair3149)) [`0234627`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/0234627eb835679b419d163450a41a2ff1e81a95), [`62841de`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/62841de132d1d24bb41d676723cf61768b75d0d6)
* **Popups:** Keep transparent preview images readable in the Black theme. (by [@alistair3149](https://github.com/alistair3149)) [`95fe1f2`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/95fe1f2bbf02a76e87d7be00e432fb535bbf6579)
* **PortableInfobox:** Use the theme colors in dark mode. (by [@alistair3149](https://github.com/alistair3149)) [`39069ae`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/39069aef394e327058c391bec1d3359c34e8c1a3)
* **RevisionSlider:** Keep icons and the pin button in place when the font size changes. (by [@daisy40](https://github.com/daisy40)) [`f118b53`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/f118b535d81d1101980676131094ddf74fec707c), [`d7e9617`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/d7e9617b169286f872133ddc3c85e41dc1a046da)
* **Score:** Show SVG scores in dark themes. (by [@alistair3149](https://github.com/alistair3149)) [`ca214e5`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/ca214e5c6e707858276f2d0909735cb0fe956f5c)
* **Semantic MediaWiki:** Make search, tables and admin pages readable in dark mode. (by [@alistair3149](https://github.com/alistair3149)) [`f2ca020`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/f2ca020ac6a4e8b4a188394491db35f22f217374), [`346a6bb`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/346a6bbfc11b7f1a3aa48b645b9ad09c142b472d)
* **Semantic Result Formats:** Match result formats to the active theme, including calendars, charts and timelines. (by [@alistair3149](https://github.com/alistair3149)) [`4bf8b84`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/4bf8b8469285927da7a65fe7ff457e19db9c29d9), [`70ebffe`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/70ebffef4eb7e5ebafcf661284b92bcfc325e752), [`1d78898`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/1d788983700283e651cebc6604eafb8272cf3484), [`9105058`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/91050588cb41951d9c4fec10ef671774746f332d), [`d39cfe8`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/d39cfe8ed1f73b1bdad53a37cfe1229c6c6a9200), [`9398751`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/939875157cc39eeac1c2e4fe451994f800acb7ae)
* **SmiteSpam:** Make the tag of unrated pages readable in dark mode. (by [@alistair3149](https://github.com/alistair3149)) [`f820e60`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/f820e6076df5409f581ec9f9f7b8c4e5f05484b0)
* **Spoilers:** Match spoilers to the current theme. (by [@alistair3149](https://github.com/alistair3149)) [`c823aa3`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c823aa3bf98103772e9b214a7b4a0abe9e4b5d31)
* **StructuredNavigation:** Remove the empty space above navigation box titles. (by [@alistair3149](https://github.com/alistair3149)) [`e435cc3`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/e435cc3b7c80a91e6554c6a49b776e4d49dc951f)
* **SyntaxHighlight:** Use the same code colors in every dark theme. (by [@alistair3149](https://github.com/alistair3149)) [`d1c465d`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/d1c465d092150de443abb680da2d380f9fbe99ca)
* **Tabs:** Make dropdown tabs readable in dark mode. (by [@alistair3149](https://github.com/alistair3149)) [`45a5a61`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/45a5a61cadc27059d00f4b1f78b3164bdc8f93a5)
* **Translate:** Make translation statistics readable in dark mode, and keep table headings below the page header. (by [@alistair3149](https://github.com/alistair3149)) [`c14564a`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c14564ac174e6cc499f0d44109a46a0674c14bbf), [`f234c2d`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/f234c2d313b36fa92f5aab1f9f1ee0693ae4ef0f)
* **TwoColConflict:** Make conflicts editable in dark themes. (by [@alistair3149](https://github.com/alistair3149)) [`6efcf8b`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/6efcf8b45d93be3fc8cfc5210f8471da2d360d8f)
* **UniversalLanguageSelector:** Keep the language menus dark in dark mode. (by [@alistair3149](https://github.com/alistair3149)) [`d92f74f`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/d92f74f2133e33b3550fa298d4349fde1f8e1397)
* **UploadWizard:** Join the two halves of the third-party notice. (by [@alistair3149](https://github.com/alistair3149)) [`055ba37`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/055ba3739b0ec604f17a9bde382f2548f3d9ca4f)
* **UserProfileV2:** Show the default avatar and edit button in dark mode. (by [@alistair3149](https://github.com/alistair3149)) [`37b35a5`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/37b35a5ec312079efe4e3e053e1ad231f2f0fc6e)
* **VisualEditor:** Make editor text, diffs and Edit Check highlights readable in dark themes. (by [@alistair3149](https://github.com/alistair3149)) [`caf9a90`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/caf9a904b18e13ac56db2e760231f8de2e31c23a), [`20c5486`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/20c54863c8890ef0d15939df3eb673c9eaae604d)
* **Wikibase:** Make item pages readable in dark mode, and keep sticky headings below the page header. (by [@alistair3149](https://github.com/alistair3149)) [`400856a`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/400856a6b63f566d95b5057f44279d92537e7714), [`7a7ce65`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/7a7ce6585ebab60c28b1163725c18630efcce7f4)
* **WikiEditor:** Show the selected special character in dark themes. (by [@alistair3149](https://github.com/alistair3149)) [`1ac99a6`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/1ac99a69950aa706bcefaf0ab33d1bb04f939cde)

#### Performance Improvements

* Open menus and scroll faster on long pages. (by [@alistair3149](https://github.com/alistair3149)) [`1de8a95`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/1de8a95d961d276eb6f031338b7f636bca0a5ca9)
* Load pages faster by letting MediaWiki cache how sections are wrapped. (by [@alistair3149](https://github.com/alistair3149)) [`5e94126`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/5e94126d6b09fdb977395af4b0e9ff886a265c9c)

### New Contributors

* [@akysil](https://github.com/akysil) made their first contribution in [#2225](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/pull/2225)
* [@JayChauhan2](https://github.com/JayChauhan2) made their first contribution in [#2285](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/pull/2285)
* [@BylerTeard](https://github.com/BylerTeard) made their first contribution in [#2297](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/pull/2297)
* [@muhammadsubhan1212](https://github.com/muhammadsubhan1212) made their first contribution in [#2330](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/pull/2330)

[See all commits](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/compare/v3.25.2...v4.0.0)

## [3.25.2](/changelogs/v3.25.2) {#v3.25.2}

Dec 5, 2026

> ⚠️ **Last release for MediaWiki 1.43–1.46:** This is the final release of Citizen v3. The next release, Citizen v4, will require MediaWiki 1.47 or later. If your wiki runs MediaWiki 1.43–1.46, stay on v3.25.2 until you upgrade MediaWiki.

> 🧩 **Cache status:** clean — no purge needed.

### Highlights

* 🐛 **Bug fixes**
  Fixes across the table of contents, sections, sticky header and VisualEditor, including a table of contents and "Last modified" label that stay put after saving with VisualEditor, contents and edit links that screen readers announce as links, and long code lines that wrap when printed.

### Changelog

#### Bug Fixes

* **commandPalette:** 🐛 keep the header icon color consistent (by [@daisy40](https://github.com/daisy40)) [`7ba778d`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/7ba778dde06e327287e7099ec3abdc5adab526d4)
* **lastModified:** 🐛 show the next time unit at the edge between two units (by [@daisy40](https://github.com/daisy40)) [`93a1bd4`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/93a1bd40730e8230830cf7a448098732fc532c13)
* **OverflowElements:** 🐛 keep nav arrows in view on tall elements (by [@Rasputin93](https://github.com/Rasputin93) and [@alistair3149](https://github.com/alistair3149)) [`2883e70`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/2883e7082ea97dd1016bda70c55f5fe1e43e5589)
* **pageFooter:** 🐛 keep the "Last modified" label after saving with VisualEditor (by [@daisy40](https://github.com/daisy40)) [`6fb746b`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/6fb746bf0c4de2010cccf161fb49eff0b1f065f3)
* **pageHeading:** 🐛 add missing unicode modifier to title parenthesis pattern (by [@daisy40](https://github.com/daisy40)) [`68468eb`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/68468ebee51623fef55d1f6b87a43f02e3c99c72)
* **pageHeading:** 🐛 match only the final parenthetical suffix of the title (by [@daisy40](https://github.com/daisy40)) [`c2ad163`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c2ad163ba37a6e9018bf9c5669eaf33386d44819)
* **pageHeading:** 🐛 use the viewer's date preferences for the user registration date (by [@daisy40](https://github.com/daisy40)) [`fb6f467`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/fb6f467403cc161dd91e0ba71320b3a489e90063)
* **pagetools:** 🐛 dim the mobile contents button behind page action dropdowns (by [@daisy40](https://github.com/daisy40)) [`614ac33`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/614ac337ea16b892c69f97cb3e2658ca73d142b1)
* **print:** 🐛 wrap long code lines instead of cutting them off (by [@daisy40](https://github.com/daisy40)) [`3c82df8`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/3c82df83083734cecf2847d61743d9db24e592bd)
* **sections:** 🐛 announce section edit links as links (by [@daisy40](https://github.com/daisy40)) [`9d88c62`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/9d88c62ea6d4e9a2a4e0a04ad191fd88fafd1851)
* **sections:** 🐛 don't toggle a section when a link in its heading is clicked (by [@daisy40](https://github.com/daisy40)) [`94ad8a2`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/94ad8a2523f72bac38d6156bc1be4bf7909ce6ae)
* **sections:** 🐛 stop the collapsed chevron showing a stray border in Firefox (by [@daisy40](https://github.com/daisy40)) [`cbe76d9`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/cbe76d9e327c65eb6daa6bb0919ce76f710e1b95)
* **stickyHeader:** 🐛 move title in the correct direction on hover in RTL (by [@daisy40](https://github.com/daisy40)) [`66ae8ee`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/66ae8ee0a55cff1666513e6ebe91b2aed529429f)
* **stickyHeader:** 🐛 stop external links in the tagline from breaking the header (by [@daisy40](https://github.com/daisy40)) [`be07e6d`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/be07e6dbb0b1b63cf02263f8bcf789b12fa88540)
* **tableOfContents:** 🐛 announce table of contents entries as links (by [@daisy40](https://github.com/daisy40)) [`abf3b93`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/abf3b932542ae2a6cd6ace1efcc95feacecc70a2)
* **tableOfContents:** 🐛 keep table of contents after saving with few headings (by [@daisy40](https://github.com/daisy40)) [`382ead6`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/382ead629ce30d29a36b6ec4abec725ee823ac8d)
* **tableOfContents:** 🐛 keep the mobile contents indicator aligned with long headings (by [@daisy40](https://github.com/daisy40)) [`6f35005`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/6f350051d98f1146a552a9e5c2d5769bdf4fcf4b)
* **VisualEditor:** 🐛 hide the mobile contents button (by [@daisy40](https://github.com/daisy40)) [`02ae05b`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/02ae05b7eed51dd65eb9cbc66ad770955ee069ff)

#### Performance Improvements

* **commandPalette:** ⚡️ request fewer thumbnail sizes in file mode (by [@alistair3149](https://github.com/alistair3149)) [`fed4d40`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/fed4d40b6655b8e9d2fe97ab8c271696345cdc3c), closes [#2159](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/2159)

### New Contributors

* [@Rasputin93](https://github.com/Rasputin93) made their first contribution in [#2191](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/pull/2191)

[See all commits](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/compare/v3.25.1...v3.25.2)

## [3.25.1](/changelogs/v3.25.1) {#v3.25.1}

Oct 28, 2026

#### Bug Fixes

* **commandPalette:** 🐛 fix the command palette not loading with RelatedArticles on MW 1.43 [`8b60707`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/8b607073766db021db87f8f32643536e296e8a7d)

## [3.25.0](/changelogs/v3.25.0) {#v3.25.0}

Oct 27, 2026

> 🧩 **Cache status:** clean — no purge needed.

### Highlights

* 🕘 **Recent shows where you went, not what you clicked**
  Recent in the command palette now remembers the place a row took you to, so a page looks like that page whether you reached it from search, related articles or a Go.

* 🐛 **Bug fixes**
  Fixes across the media viewer, editors, command palette and page tools, including images no longer cut off at the bottom in the media viewer, an editing font that follows your font size preference, edit counts and dates shown in your interface language, and more.

### Changelog

#### Features

* **checkuser:** ✨ add skinStyles for CheckUser (by [@daisy40](https://github.com/daisy40)) [`29cc067`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/29cc0674732d2b02574dd09fa50c1c5f76f34539)
* **commandPalette:** ✨ add keyboard activation to search trigger (by [@Vonavy](https://github.com/Vonavy) and [@alistair3149](https://github.com/alistair3149)) ([#2055](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/2055)) [`8c4e697`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/8c4e6976182453af77b633c90273daaaf38fb7f4)
* **commandPalette:** ✨ make Recent remember places instead of rows (by [@alistair3149](https://github.com/alistair3149)) [`8e33ec1`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/8e33ec12a7d3610570f8295046a4fc22172f3aeb)
* **commandPalette:** ✨ show the page a go landed on in Recent (by [@alistair3149](https://github.com/alistair3149)) [`a96c641`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/a96c6410e8483c03578c0c3ea478ae672a27e1a2)
* **commandPalette:** ✨ show who edited and when, user buttons and file thumbnails in Recent (by [@alistair3149](https://github.com/alistair3149)) [`8c7248c`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/8c7248c84c8b7a7bfb3ab186dfa605e3ec5c97be)

#### Bug Fixes

* **CodeMirror:** 🐛 align syntax highlighting with the text in VisualEditor on MW 1.43 (by [@alistair3149](https://github.com/alistair3149)) [`e001afc`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/e001afc869dd6fe33a7ff58ecb3b02a90bf04bd5)
* **CodeMirror:** 🐛 keep line numbers the same size as the editor text (by [@alistair3149](https://github.com/alistair3149)) [`5094226`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/509422670afccc3afd2e698b7879f0e9e13a7853)
* **commandPalette:** 🐛 add edit button to related articles (by [@daisy40](https://github.com/daisy40)) [`6d35e8a`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/6d35e8a5ccd69010f4142edcb9658cfc017f17d3)
* **commandPalette:** 🐛 follow RelatedArticles' namespaces for related pages (by [@daisy40](https://github.com/daisy40)) [`68f6fb8`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/68f6fb835276c8c1026adc9bdb5494a6d757bb62)
* **commandPalette:** 🐛 format history and Recent dates in the interface language (by [@daisy40](https://github.com/daisy40)) [`282da37`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/282da37586f541df8a831446d7001fd4199dcbbe)
* **commandPalette:** 🐛 never overwrite a newer Recent history (by [@alistair3149](https://github.com/alistair3149)) [`7de4e78`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/7de4e785e93a95202d2be6e647cdc01c09786dfc)
* **commandPalette:** 🐛 remember rows opened with a middle click in Recent (by [@alistair3149](https://github.com/alistair3149)) [`c1ed3cc`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c1ed3cc1bb102b6b832d50ec1cb5856cb83eb412)
* **commandPalette:** 🐛 show file upload dates in the interface language (by [@daisy40](https://github.com/daisy40)) [`e9d0bab`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/e9d0bab23c385f08b82c98d7eb51ff7d504f55ae)
* **editfont:** 🐛 scale edit font with font size preference (by [@daisy40](https://github.com/daisy40)) [`7a8b1b4`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/7a8b1b4102782d8ac4b32433ac707058c1eb71d8)
* **file:** 🐛 make #filetoc scrollable on narrow viewports (by [@daisy40](https://github.com/daisy40)) [`3ca98f9`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/3ca98f90d2486e55079e6e4ac5de28d2da96898e)
* **footer:** 🐛 keep visited links in the footer the same color on hover (by [@daisy40](https://github.com/daisy40)) [`4c222ee`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/4c222ee99c5aba1dccffb2f11cb4fffba976de33)
* **hacks:** 🐛 keep the hover background on feed links (by [@daisy40](https://github.com/daisy40)) [`1a6b073`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/1a6b073436926279dd936da084cc7e8027781710)
* **links:** 🐛 show external link icon in page info (by [@daisy40](https://github.com/daisy40)) [`c557c53`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c557c531dc5dc2be5e8a2d5bcf7e20867dff8a96)
* **MsUpload:** 🐛 stop upload button icon from tiling in the toolbar (by [@daisy40](https://github.com/daisy40)) [`04268e9`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/04268e93bd42908ef6efd3f69619c745cecdf5b0)
* **MultimediaViewer:** 🐛 stop download and copy buttons from shrinking in dialogs (by [@daisy40](https://github.com/daisy40)) [`31baee5`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/31baee55ce7200483eefc7cd022148dae743c530)
* **MultimediaViewer:** 🐛 stop the media viewer cutting off the bottom of images (by [@alistair3149](https://github.com/alistair3149)) [`060001f`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/060001ff7bb4aa30783fafc7d1a7a837028f5cf6), closes [#1230](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1230)
* **MultimediaViewer:** 🐛 use dark-mode link and focus colors on the black overlay (by [@alistair3149](https://github.com/alistair3149) and [@daisy40](https://github.com/daisy40)) [`416e01f`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/416e01fc0359ca5399e9fafaf8f68e4ef0e08049)
* **overflow:** 🐛 show scroll hints on the correct side in right-to-left content (by [@alistair3149](https://github.com/alistair3149)) [`0f10540`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/0f10540e5c1809c92810980a91c694f8102aaf55)
* **overflow:** 🐛 tolerate subpixel rounding when detecting scroll end (by [@daisy40](https://github.com/daisy40) and [@alistair3149](https://github.com/alistair3149)) ([#2028](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/2028)) [`b464004`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/b4640041e4c33dcf18540a81af0a11517745f595)
* **pageHeading:** 🐛 format edit count tagline according to the interface language (by [@daisy40](https://github.com/daisy40)) [`3d8a590`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/3d8a590b38140c0f6f2e985b0ba8dc671ba12846)
* **pagetools:** 🐛 hide empty "Views" heading in the mobile actions menu (by [@daisy40](https://github.com/daisy40)) [`78faed9`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/78faed9035f551c5d23c09440a2f7339e2d24ab7)
* **pagetools:** 🐛 hide selected tabs from the tab order (by [@daisy40](https://github.com/daisy40)) [`6f39357`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/6f39357882099039c1d17cb5314190b9175d4484)
* **tableOfContents:** 🐛 hide Back to top from keyboard and screen readers at the top of the page (by [@daisy40](https://github.com/daisy40)) [`69fd0e2`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/69fd0e2107c4e7005f6459d3e4d4b259f2a1af46)
* **userMenu:** 🐛 change user group link color on active state (by [@daisy40](https://github.com/daisy40)) [`dc92b2c`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/dc92b2c039a7dd38280e2ced740314d698b4723e)
* **userMenu:** 🐛 format edit count according to the interface language (by [@daisy40](https://github.com/daisy40)) [`c4a0a07`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c4a0a0795dae80037720bddf5ad51f23883446ee)
* **VisualEditor:** 🐛 add active state to the category edit button (by [@daisy40](https://github.com/daisy40)) [`3f0a058`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/3f0a058733d7044e5bd45657af82f4d3d149c4c1)
* **VisualEditor:** 🐛 remove overlay z-index override (by [@Vonavy](https://github.com/Vonavy)) [`0c5cbe7`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/0c5cbe7f4af6c8dfaf0964b7feb72bf653611a46)
* **WikiEditor:** 🐛 keep toolbar icons centered when font size changes (by [@daisy40](https://github.com/daisy40)) [`57047d5`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/57047d59d4ca7db9ae1860018d0a04967c5420bd)

#### Performance Improvements

* **commandPalette:** ⚡️ build only the Recent rows the palette shows (by [@alistair3149](https://github.com/alistair3149)) [`ac32db9`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/ac32db9e2ce8127c4a280d86629dc05a7bbfdfc9)
* **commandPalette:** ⚡️ check where a go landed once the page is idle (by [@alistair3149](https://github.com/alistair3149)) [`1b52e31`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/1b52e31cb5d2466817a71b2ec4e152940b40a701)

#### Miscellaneous Chores

* **showcase:** 🔧 hide Mailchimp's signup pop-up in screenshots (by [@alistair3149](https://github.com/alistair3149)) [`7fabfdb`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/7fabfdba06cda4b15199da1bc0282a1ef6b88112)
* **showcase:** 🔧 refresh the screenshots (by [@alistair3149](https://github.com/alistair3149)) [`f4e0d89`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/f4e0d8906eaaaed3936bfdd49ab312dc282301b1)
* **showcase:** refresh article counts and screenshots (by [@alistair3149](https://github.com/alistair3149)) [`fec54c8`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/fec54c88439821aef9ecc475ac873618d41a8350)

[See all commits](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/compare/v3.24.0...v3.25.0)

## [3.24.0](/changelogs/v3.24.0) {#v3.24.0}

Oct 1, 2026

> 🧩 **Cache status:** covered by compat — set [`$wgCitizenCompat = true;`](https://mwcitizen.skin/guide/upgrading) to upgrade without a purge.

### Highlights

* 🧩 **Add your own panels to the side column**
  Wikis can now give the side column panels of their own, such as a recent changes feed, filled by a gadget or site script. Pages with only Last modified no longer show the side column by default. See [Side column](https://mwcitizen.skin/features/side-column).

* 🔎 **Go straight to the page you typed**
  Pressing Enter in the command palette now opens the page you typed, rather than a search for it. Recent also lists each page once however you opened it, holds up to eight entries, and leaves out the page you are on, and `?` opens help as a list of modes you can search.

* 🎨 **Easier-to-read code**
  Syntax colors in code blocks have been rebalanced so every one stays readable against the block in both light and dark mode, and the CodeMirror and CodeEditor editors keep the skin's colors, including on MediaWiki 1.46.

* 📑 **A redesigned collapse toggle in the table of contents**
  The toggle now sits on the outline's rail, so long headings keep their full width and the toggle stays level with their first line.

### Changelog

#### Features

* **commandPalette:** ✨ go straight to the page you typed when you press Enter (by [@alistair3149](https://github.com/alistair3149)) [`ed9fece`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/ed9feceac6e5cf19c3541653d11031240b197c92)
* **commandPalette:** ✨ leave the page you are on out of Recent (by [@alistair3149](https://github.com/alistair3149)) [`a683f5e`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/a683f5eee9f0d8210c2094ae1993f12f79e80c99)
* **commandPalette:** ✨ open help as a mode you can search (by [@alistair3149](https://github.com/alistair3149)) [`8c1d86f`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/8c1d86f1e80e289dd9d9d64f6480968639abc5c4), closes [#1943](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1943) [#1942](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1942)
* **commandPalette:** ✨ show each page once in Recent, however you opened it (by [@alistair3149](https://github.com/alistair3149)) [`c93ec15`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c93ec15ea433f9d3ad93f934b89eab480102bb19), closes [#1952](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1952)
* **commandPalette:** ✨ show up to eight entries in Recent (by [@alistair3149](https://github.com/alistair3149)) [`affb167`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/affb1674ee6915af675c14cf3451a1b628f78565)
* **pageAside:** ✨ let scripts add panels to the side column (by [@alistair3149](https://github.com/alistair3149)) ([#1959](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1959)) [`0ad04df`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/0ad04dfa193e3ca7fcbfb2780dca58724b6fdbf8)
* **pageAside:** ✨ let wikis declare side column panels (by [@alistair3149](https://github.com/alistair3149)) [`e365f1e`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/e365f1ecd2084e74725e56140f41e2b1503ffb16)
* **tableOfContents:** ✨ put the section toggle on the outline's rail (by [@alistair3149](https://github.com/alistair3149)) [`a02bf4c`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/a02bf4c0f0d4756c62ba9a669eabf4deb57bbf78)
* **tokens:** ✨ revamp the code block colors for readability (by [@alistair3149](https://github.com/alistair3149)) [`0ca92c7`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/0ca92c7fd5c7235203b861e03a09f835f8db7021), closes [#1926](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1926)
* **VisualEditor:** ✨ distinguish parameter notices in the template dialog (by [@daisy40](https://github.com/daisy40) and [@alistair3149](https://github.com/alistair3149)) ([#1958](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1958)) [`58f5190`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/58f51905e41a1472a166078a089bbdfc5565ea47)

#### Bug Fixes

* **CodeEditor:** 🐛 keep the skin's colors when the editor changes theme (by [@alistair3149](https://github.com/alistair3149)) [`03972bd`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/03972bdec7f42d810d2d8b9c7140463612f8ad26)
* **CodeEditor:** 🐛 theme the editor colors that were leaking through (by [@alistair3149](https://github.com/alistair3149)) [`2236f9e`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/2236f9eed64e4bd9149f3b0005f67f6500ec6b20)
* **CodeMirror:** 🐛 color the syntax MediaWiki 1.46 added (by [@alistair3149](https://github.com/alistair3149)) [`a1187c5`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/a1187c567166ff21f20bc430c3d058ea1a08c694)
* **CodeMirror:** 🐛 restore the editor styles on MediaWiki 1.46 (by [@alistair3149](https://github.com/alistair3149)) [`c97caf0`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c97caf095583e6459b56f763ae630e53d31c2a26)
* **commandPalette:** 🐛 hide the edit button on pages that cannot be edited (by [@alistair3149](https://github.com/alistair3149)) [`4b77353`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/4b77353a0dc1ac57622d06fd6a424e22850868f6), closes [#1930](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1930)
* **commandPalette:** 🐛 keep keyboard focus in the palette when clicking inside it (by [@alistair3149](https://github.com/alistair3149)) [`befe4e7`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/befe4e7681a370acd020275d956d55fbb8c8a2ec), closes [#1944](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1944)
* **commandPalette:** 🐛 let Backspace and Return work on the iOS symbol keyboard (by [@alistair3149](https://github.com/alistair3149)) [`898f6cc`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/898f6cc85ebcdeb66531a314094940b26e0ab4a7), closes [#1945](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1945)
* **commandPalette:** 🐛 let typing and Backspace work while help describes a mode (by [@alistair3149](https://github.com/alistair3149)) [`736748b`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/736748b09ff82ec58947e160e575de9235d14b3d), closes [#1941](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1941)
* **commandPalette:** 🐛 list every special page in action mode (by [@alistair3149](https://github.com/alistair3149)) [`b5db70a`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/b5db70ad55d7df9126f92b9789952c9a6ee15942)
* **commandPalette:** 🐛 treat every name of a special page as the same page (by [@alistair3149](https://github.com/alistair3149)) [`19e1a60`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/19e1a60c5c2dd3b492e21b123f44a3bd5ba14d02), closes [#1992](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1992) [#1993](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1993) [#1994](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1994)
* **core:** 🐛 keep the Special:Upload file description within narrow screens (by [@alistair3149](https://github.com/alistair3149)) [`459ecfb`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/459ecfb20351d04d2c255446c5e6101a74aa6ba4)
* **core:** 🐛 show the Special:Upload summary in the wikitext editor font (by [@alistair3149](https://github.com/alistair3149)) [`6cba5d7`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/6cba5d715ff30b532bac2d0bfec12caf644f244a)
* **core:** 🐛 show the URL upload source on Special:Upload as tabs (by [@alistair3149](https://github.com/alistair3149)) [`bb5ee64`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/bb5ee64581270f94cb9a3e7f920c82eae28c5c3a)
* **core:** 🐛 style the choices and warning on the Special:Upload warning form (by [@alistair3149](https://github.com/alistair3149)) [`5834b95`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/5834b958610dec794203a38a2b44f6223b5b7ef4)
* **fonts:** 🐛 add Cyrillic subsets for the Roboto Mono webfont (by [@daisy40](https://github.com/daisy40)) [`957d363`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/957d363148492d27d76b8fa76fce204801574af7)
* **overflowElements:** 🐛 clip sticky table header to the wrapper's rounded corners (by [@daisy40](https://github.com/daisy40)) [`3cc24a7`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/3cc24a73d3b39b71e3db54ab832b1db37b32bb2c)
* **pageAside:** 🐛 stop showing the side column just for Last modified (by [@alistair3149](https://github.com/alistair3149)) [`550005f`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/550005f127f362cf8bd56176ac79e510db7f01e6)
* **pageTools:** 🐛 follow the wiki's editor tab order in the merged edit button (by [@alistair3149](https://github.com/alistair3149)) [`463087a`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/463087a1b61019a0b7d3d599555a0f5c6307474d)
* **pageTools:** 🐛 show the page actions menu in Safari on phones (by [@alistair3149](https://github.com/alistair3149)) [`30b35df`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/30b35df9561bd963b819ba8c11665dc93a5b87cc), closes [#1892](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1892)
* **preferences:** 🐛 toggle a switch when its label is clicked (by [@alistair3149](https://github.com/alistair3149)) [`8e48bc3`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/8e48bc3da1524710ebca3e3d0550dfcd151b7986), closes [#1987](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1987)
* **tests:** 🐛 make the codex.js mock resolver work on Windows (by [@daisy40](https://github.com/daisy40)) [`e51fd28`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/e51fd282859fe4afe10c8b6358d1660ffde9f250)

#### Miscellaneous Chores

* **showcase:** 🔧 refresh wiki article counts and screenshots (by [@alistair3149](https://github.com/alistair3149)) [`813870f`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/813870f7da6b47fd90cad5c51135b17655e6ab7f)

### New Contributors

* [@daisy40](https://github.com/daisy40) made their first contribution in [#1958](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/pull/1958)

[See all commits](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/compare/v3.23.0...v3.24.0)

## [3.23.0](/changelogs/v3.23.0) {#v3.23.0}

Sep 21, 2026

> ✅ **Cache status:** clean — no purge required after upgrading.

### Highlights

* 📱 **More room to read on mobile**
  On narrow screens the sticky title bar is gone. The contents button now names the section you are reading, and the page bar is down to Edit and one overflow menu that holds every other tab.

* ⚡ **Faster page loads**
  Citizen's webfont is now a fraction of its old size: the Latin file drops from 120 KB to 34 KB, and every other language range by a similar share. Devices that already have Roboto installed — every Android phone among them — use their own copy and download nothing at all.

* 🪣 **Browse Bucket data from the command palette**
  Wikis running Bucket gain a `/bucket:` mode for browsing the wiki's buckets, their fields and their values — and for copying the query you built as a snippet ready to drop into a Lua module.

* 🎨 **A more compact color picker**
  The legacy color picker in preferences now shows Auto, Light and Dark as a segmented track of icons instead of three swatch cards, so it takes up far less of the panel.

### Changelog

#### Features

* **commandPalette:** ✨ browse Bucket data with a drill-down mode (by [@alistair3149](https://github.com/alistair3149)) [`0e33ade`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/0e33adef314d69f95390f0f8bf7d64dfb32362e3)
* **commandPalette:** ✨ search for text that starts with a trigger character (by [@alistair3149](https://github.com/alistair3149)) [`5eb1fe8`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/5eb1fe872225fddba8debbc7c82290481ce819a3), closes [#1710](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1710)
* **ManageWiki:** ✨ add icons to the module tabs (by [@alistair3149](https://github.com/alistair3149)) [`1a2e33b`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/1a2e33bd6527bc09c5a1ee92d1a51e3cd4eb99d3)
* **pagetools:** ✨ reduce the mobile page bar to edit and the overflow (by [@alistair3149](https://github.com/alistair3149)) [`c25da52`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c25da52d2cd4902a59f56d1d193b9ab9e43c1bd8)
* **preferences:** ✨ show color options as a segmented track of icons (by [@alistair3149](https://github.com/alistair3149)) [`1b73328`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/1b73328e1dd271736ac68d152286f43e8a7ffebe)
* **stickyHeader:** ✨ drop the sticky bar below tablet (by [@alistair3149](https://github.com/alistair3149)) [`be6ed58`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/be6ed58a2366bf508053f98f7362855266d1260a)
* **tableOfContents:** ✨ give the mobile contents control the section you are in (by [@alistair3149](https://github.com/alistair3149)) [`91b6b5a`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/91b6b5abcb579ea47a1ce598f6721894b0cf4c16)

#### Bug Fixes

* **fonts:** 🐛 refresh the Roboto Flex subsets and their unicode ranges (by [@alistair3149](https://github.com/alistair3149)) [`c7b607d`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c7b607d9b013af7866d6a339206df3d3020fda32)
* **lists:** 🐛 stop long list numbers from being cut off (by [@alistair3149](https://github.com/alistair3149)) [`5473f06`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/5473f06f0e4beffaa7055f9da5918ebc927b88a6)
* **overflowElements:** 🐛 let Enter submit forms that contain a scrollable table (by [@alistair3149](https://github.com/alistair3149)) [`351aec7`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/351aec76d369510da5528897c7d5cab246c87794), closes [#1284](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1284)
* **pageAside:** 🐛 keep the side column off the main page (by [@alistair3149](https://github.com/alistair3149)) [`8bf40aa`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/8bf40aa6d3b9fb7140375e55b9291c45d86a732e)
* **pagetools:** 🐛 drop the button chrome from rows moved into the overflow card (by [@alistair3149](https://github.com/alistair3149)) [`826e8c4`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/826e8c44917dd1be9f0dcd36b3731fcad4f53721)
* **pagetools:** 🐛 keep the page tab labels at the menu's text size (by [@alistair3149](https://github.com/alistair3149)) [`4e60d75`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/4e60d75634017e8e91ef71c193dcfb2921ff08ed)
* **pagetools:** 🐛 make every page tab visible and reachable on mobile (by [@alistair3149](https://github.com/alistair3149)) [`a76784c`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/a76784c8b4e0bfaeaed8fafb9d5f067f1e742482), closes [#1847](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1847)
* **preferences:** 🐛 smooth the color split on theme swatches (by [@alistair3149](https://github.com/alistair3149)) [`10e6fd9`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/10e6fd91cb99369b2bc2e6861723ead920ce9e67), closes [#1904](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1904)
* **toc:** 🐛 stop section labels piling up in the contents control (by [@alistair3149](https://github.com/alistair3149)) [`c6500a8`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c6500a8a44e8bdaa25bc1f4d5bc67464a551dc44)
* **tokens:** 🐛 restore escape on the dark backdrop token (by [@alistair3149](https://github.com/alistair3149)) [`c379144`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c379144fda51379ecd2dbe9141a7bd19a0fd6509), closes [#1873](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1873)

#### Performance Improvements

* **fonts:** ⚡️ shrink the Roboto Flex download by pinning optical size and grade (by [@alistair3149](https://github.com/alistair3149)) [`346c63d`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/346c63d16f7a0f1940e981fcc6e83ca7ff4c8ef9), closes [#1879](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1879)
* **fonts:** ⚡️ use the device's own Roboto instead of downloading it (by [@alistair3149](https://github.com/alistair3149)) [`8d11369`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/8d11369314138c573cc4f861ab079aa55bf307df)

[See all commits](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/compare/v3.22.0...v3.23.0)

## [3.22.0](/changelogs/v3.22.0) {#v3.22.0}

Sep 2, 2026

> 🧩 **Cache status:** covered by compat — set [`$wgCitizenCompat = true;`](https://mwcitizen.skin/guide/upgrading) to upgrade without a purge.

### Highlights

* 📑 **Sections that collapse cleanly**
  The collapse control has moved to the end of the heading, edit links step out of the way while a section is closed, and heading spacing stays put as sections open and shut.

* 🔠 **Spacing that follows your reading size**
  Choose a larger or smaller text size and the space around paragraphs, headings and images scales with it, so the page keeps its rhythm instead of feeling cramped or loose.

* 🎛️ **A redesigned Text and Width picker**
  Both have left their dropdowns for a segmented track that shows every option at once, each segment drawing what it does — a sample of text at that size, a page at that measure — with the current value in the label row. The track is also a new widget type your own preferences can use, see [Widget types](https://mwcitizen.skin/features/preferences#widget-types).

* ⌨️ **Keyboard shortcuts drawn as keys**
  Shortcut hints in menus and the command palette are now shown as individual keycaps, and Ctrl+Enter opens a command palette result in a new tab.

* ⚡ **Menus that open faster**
  The command palette, preferences, share and notification panels each used to fetch their own copy of Vue. They now share one, so only the first panel you open pays to download it and the rest arrive much lighter.

### Changelog

#### Features

* **keyboardHint:** ✨ draw shortcut keys as keycaps (by [@alistair3149](https://github.com/alistair3149)) [`17335d2`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/17335d25e687f7c1039267337ecfd1e7b9c15384)
* **keyboardHint:** ✨ give each key in a shortcut its own cap (by [@alistair3149](https://github.com/alistair3149)) [`82b2f7a`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/82b2f7a68f40a4e14bce693bb6fa2cfb31c5794e)
* **preferences:** ✨ show text and width options as a segmented track (by [@alistair3149](https://github.com/alistair3149)) [`7c618e7`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/7c618e74ee00326a716f41190b3e38d94eae146a)
* **sections:** ✨ hide the edit buttons when a section is collapsed (by [@alistair3149](https://github.com/alistair3149)) [`7b5965e`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/7b5965e8c693e4c5b092e604eb1511e0a45d7370)
* **sections:** ✨ move the collapse control to the end of the heading (by [@alistair3149](https://github.com/alistair3149)) [`3716455`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/37164553286af031df01c44c658ff992a1293659)
* **VisualEditor:** ✨ tighten spacing for template editor (by [@alistair3149](https://github.com/alistair3149)) [`d97e788`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/d97e78868d854389fd3ab9ba09e7b148c8639ff1)

#### Bug Fixes

* **CiteThisPage:** 🐛 correct the heading class in the citation box selector (by [@alistair3149](https://github.com/alistair3149)) [`9614275`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/96142751118ce415a216daaae7c3df29d39455cb)
* **commandPalette:** 🐛 open a result in a new tab with Ctrl+Enter (by [@alistair3149](https://github.com/alistair3149)) [`c57cd3c`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c57cd3ce1db8cac91e59bc925aa39f05c8ea6f5d)
* **commandPalette:** 🐛 say what the mode callback arrays contain (by [@alistair3149](https://github.com/alistair3149)) [`834f254`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/834f2548b3fef687ea0bf92c228d4c9f5a754b23)
* **commandPalette:** 🐛 stop recent results remembering how they were opened (by [@alistair3149](https://github.com/alistair3149)) [`32149c9`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/32149c9b7f2baca41d5fee19cf667964fd8ae6c8)
* **commandPalette:** 🐛 survive a handler with malformed triggers (by [@alistair3149](https://github.com/alistair3149)) [`6fa439e`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/6fa439ef7042bca427226a23373a7d68caca5361), closes [#1816](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1816)
* **core:** 🐛 lift bordered content boxes one step off the page (by [@alistair3149](https://github.com/alistair3149)) [`fd0481c`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/fd0481c2526bd6ce93e33ef672d7aab394f3e8ce)
* **dropdown:** 🐛 stop one Escape closing both a select and the dropdown (by [@alistair3149](https://github.com/alistair3149)) [`600ea90`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/600ea901aad5075ddb7801688a69548fd9951f64), closes [#1740](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1740)
* **pwa:** 🐛 stop refetching the logos on every manifest request (by [@alistair3149](https://github.com/alistair3149)) [`e7a1e5e`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/e7a1e5ee7573f19f222d2f72c2b29dd8c808575d), closes [#1833](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1833)
* **sections:** 🐛 collapse hatnotes and cards fully (by [@alistair3149](https://github.com/alistair3149)) [`97a3616`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/97a361623ed654d80fc7a9b3004d3fc70a5edd52)
* **sections:** 🐛 keep heading spacing steady when a section collapses (by [@alistair3149](https://github.com/alistair3149)) [`5386cc5`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/5386cc537a8cbf78d9ae627b81e5137d82b33ec5)
* **spacing:** 🐛 scale content spacing to the reading text size (by [@alistair3149](https://github.com/alistair3149)) [`3e4663e`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/3e4663e1c4726dc99db211bfe5fe8ec2beb5245b)
* **templates:** 🐛 separate icon button link attributes (by [@alistair3149](https://github.com/alistair3149)) [`acf3325`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/acf33253913a1ac6b9c8d5728fa95ba190ece3af)
* **typography:** 🐛 scale heading spacing to the reading text size (by [@alistair3149](https://github.com/alistair3149)) [`a4ca6c8`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/a4ca6c8663261b0828bcf548d8f631edd83fe2ba)
* **userMenu:** 🐛 label the registration date as membership (by [@alistair3149](https://github.com/alistair3149)) [`e73fd8b`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/e73fd8b81a1f158e725514c00a6b102be0c1b496)
* **userMenu:** 🐛 link user groups to their group page (by [@alistair3149](https://github.com/alistair3149)) [`d1ed0ab`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/d1ed0abf530ba3d10f4fd28117a1acfad5344b99)
* **userMenu:** 🐛 show real name alongside username (by [@alistair3149](https://github.com/alistair3149)) [`80ecc8c`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/80ecc8c7088b774b7428cf084febdb4c370ae6eb)
* **VisualEditor:** 🐛 correct background color for sticky header in template dialog (by [@alistair3149](https://github.com/alistair3149)) [`09b9168`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/09b916894946d2fbf05eb39601b62db54ae227b4)
* **VisualEditor:** 🐛 fix toolbar z-index for MW 1.46 (by [@alistair3149](https://github.com/alistair3149)) [`462a6bf`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/462a6bfeb1643151f77dc15ac2c8f2f530559c6f)
* **WikiLove:** 🐛 fix missing heart icon for the button (by [@Zippybonzo](https://github.com/Zippybonzo)) ([#1846](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1846)) [`346ccd3`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/346ccd3d95779069885880c06655366426f96fec)

#### Performance Improvements

* ⚡️ load Vue once and reuse it across every menu that needs it (by [@alistair3149](https://github.com/alistair3149)) [`f1595a7`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/f1595a7b327e40863c86a574dc39d651d3d566a7)

#### Miscellaneous Chores

* **commandPalette:** 🔧 check for null and unknown catch values (by [@alistair3149](https://github.com/alistair3149)) [`977abcf`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/977abcffb3a09e48f031e5f87df0d7ba2c705314)
* **commandPalette:** 🔧 enable the strict flags that already pass (by [@alistair3149](https://github.com/alistair3149)) [`d654154`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/d654154b9541383f55c3377131dff2ee6fdc86df)
* **commandPalette:** 🔧 type-check the JSDoc annotations (by [@alistair3149](https://github.com/alistair3149)) [`bfa910c`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/bfa910cf75e47f08240838d53041392aa48cac35), closes [#1775](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1775)

### New Contributors

* [@Wecury](https://github.com/Wecury) made their first contribution in [#1839](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/pull/1839)
* [@Zippybonzo](https://github.com/Zippybonzo) made their first contribution in [#1846](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/pull/1846)

[See all commits](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/compare/v3.21.0...v3.22.0)

## [3.21.0](/changelogs/v3.21.0) {#v3.21.0}

Aug 16, 2026

> ⚠️ **Using UploadWizard?** The sidebar's "Upload file" link is now the one MediaWiki builds, so Citizen no longer points it at UploadWizard by itself. See [Point the upload link somewhere else](https://mwcitizen.skin/customization/recipes#point-the-upload-link-somewhere-else) to send people there again.

> ✅ **Cache status:** clean — no purge required after upgrading.

### Highlights

* 📤 **The upload link follows your wiki's settings**
  "Upload file" now honours `$wgUploadNavigationUrl` and only shows up for people who are allowed to upload, and `Special:Upload` itself is styled to match the rest of the skin.

* 🔍 **Command palette results you can read**
  Badges no longer squeeze out the page title, redirect labels that just repeat the title are hidden, and pressing Enter opens the result you typed for rather than one that arrived a moment later.

* 📱 **A richer app install prompt**
  Wikis can now give the installable app its own shortcuts and screenshots, so the install dialog can show what the wiki looks like and the installed app can jump straight to the pages people use most — see [Progressive Web App](https://mwcitizen.skin/features/progressive-web-app).

### Changelog

#### Features

* **core:** ✨ add upload file page styles (by [@wlft](https://github.com/wlft) and [@alistair3149](https://github.com/alistair3149)) ([#1784](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1784)) [`c6819c4`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c6819c465b7bb7ed7211742f420bd003282fe58a)
* **pwa:** ✨ allow configuring the app manifest screenshots (by [@alistair3149](https://github.com/alistair3149)) [`f050ab6`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/f050ab684ae575bae7ada98de54066b689196e35)
* **pwa:** ✨ allow configuring the app manifest shortcuts (by [@alistair3149](https://github.com/alistair3149)) [`25afdca`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/25afdca14984dad355a02a771eb1f2034e003c93), closes [#1274](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1274)

#### Bug Fixes

* **ArticleFeedbackv5:** 🐛 make the whole Yes/No button clickable (by [@alistair3149](https://github.com/alistair3149)) [`38d54f9`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/38d54f941e25db0885e3d3514649b31e89fef05c), closes [#1777](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1777)
* **ArticleFeedbackv5:** 🐛 show hover and focus states on the back button (by [@alistair3149](https://github.com/alistair3149)) [`d4ce79e`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/d4ce79ebf1355ea4ac597ac02e0861724790449b)
* **commandPalette:** 🐛 abort in-flight requests from zero-debounce providers (by [@alistair3149](https://github.com/alistair3149)) [`4e3fa7f`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/4e3fa7fa14a50c5fd82e1ad0cee3d68f58595d48)
* **commandPalette:** 🐛 add the missing label for the dismiss button (by [@alistair3149](https://github.com/alistair3149)) [`bb911c1`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/bb911c196155076487abd2c015f58ccc950a813a)
* **commandPalette:** 🐛 cancel command handler requests on a new keystroke (by [@alistair3149](https://github.com/alistair3149)) [`bf8b5e2`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/bf8b5e20ef4be982f11e0e59a25c7c0180d2c498)
* **commandPalette:** 🐛 hide redirect labels that repeat the page title (by [@alistair3149](https://github.com/alistair3149)) [`8aee2d5`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/8aee2d5cb318f75abca2edcd497161c2e90bf7e6), closes [#1715](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1715)
* **commandPalette:** 🐛 only activate results that match the typed query (by [@alistair3149](https://github.com/alistair3149)) [`523ce45`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/523ce4557304657007ca0c9bd9831c9098593e28), closes [#1196](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1196)
* **commandPalette:** 🐛 stop badges duplicating when two share a label (by [@alistair3149](https://github.com/alistair3149)) [`a742586`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/a742586013037bb7605dbc71dfef4e28fdf16b34)
* **commandPalette:** 🐛 stop result badges from squeezing out the title (by [@alistair3149](https://github.com/alistair3149)) [`81b479c`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/81b479c9086a5dacd9e12cb5fe9d94fc2c28aeca)
* **DiscussionTools:** 🐛 show the subscribe button beside the edit links (by [@alistair3149](https://github.com/alistair3149)) [`a4824e6`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/a4824e6afae4f517a5c4c25b90de714b5bcfcede)
* **docs:** 🐛 📚️ add file extensions to relative imports (by [@alistair3149](https://github.com/alistair3149)) [`fd0b08c`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/fd0b08cbc11233475240ff2d38c7443b84cfa015)
* **docs:** 🐛 📚️ restore the copy button hover state (by [@alistair3149](https://github.com/alistair3149)) [`c492db4`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c492db48a8b12e11e7b04fd9f20f5fa9b7f52668)
* **menu:** 🐛 respect $wgUploadNavigationUrl and upload permissions (by [@alistair3149](https://github.com/alistair3149)) [`c314574`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/c31457490cd9d07847e99f32b9c3131b544d2159)
* **pwa:** 🐛 bound the logo requests the app manifest makes (by [@alistair3149](https://github.com/alistair3149)) [`5c622c5`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/5c622c5eb3e6c3fa1e47ea772bc14bb08f892f36)
* **pwa:** 🐛 leave out manifest fields the wiki has not set (by [@alistair3149](https://github.com/alistair3149)) [`a75a130`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/a75a1306baa9d1dd5628fc7e47b850253d990bd7)
* **pwa:** 🐛 stop the recent changes shortcut warning on every request (by [@alistair3149](https://github.com/alistair3149)) [`307bbc7`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/307bbc7cdbc0a6707b07476e262bebe851958b2a)
* **siteStats:** 🐛 tell screen readers what each statistic counts (by [@alistair3149](https://github.com/alistair3149)) [`27cf0ac`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/27cf0ac7ab6bab7ed8281cad712b1e1f1b88886b)

[See all commits](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/compare/v3.20.0...v3.21.0)

## [3.20.0](/changelogs/v3.20.0) {#v3.20.0}

Aug 8, 2026

> ✅ **Cache status:** clean — no purge required after upgrading.

### Highlights

* 🔔 **A simpler notification panel**
  The panel now shows just your unread notifications in a single list, and it can bring in notifications from the other wikis you are connected to.

* 🔍 **A faster, steadier command palette**
  Results turn up sooner as you type and the palette is ready almost as soon as you reach for it, with fixes for input methods, AltGr and non-QWERTY layouts, reading direction, namespace aliases, and screen reader announcements.

* ⚙️ **Preference defaults set on the wiki**
  Administrators can choose which preferences Citizen starts with, and hide the ones their wiki does not use, from `MediaWiki:Citizen-preferences.json` — see [Preferences](https://mwcitizen.skin/features/preferences).

* 🛡️ **Cached pages survive an upgrade**
  Switch on `$wgCitizenCompat` and pages your wiki cached under an older Citizen keep rendering acceptably while those caches expire — see [Upgrading](https://mwcitizen.skin/guide/upgrading).

* ⚡ **Smoother all round**
  Scrolling stays smooth where sticky headers and frosted glass used to make it stutter, and the notification panel no longer does its work twice on the way open.

### Changelog

#### Features

* **compat:** ✨ keep cached pages rendering after a skin upgrade (by [@alistair3149](https://github.com/alistair3149)) ([#1719](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1719)) [`e530167`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/e53016721750ef2224ced590a8066a6777df4d36)
* **notifications:** ✨ group the panel actions in a footer (by [@alistair3149](https://github.com/alistair3149)) [`8db99af`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/8db99afca109270c905b3e8c6f56511599874d45)
* **notifications:** ✨ read other wikis' notifications from the panel (by [@alistair3149](https://github.com/alistair3149)) [`d5b2b03`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/d5b2b0358481388160a8ffb859ee9885a35ddb8b)
* **notifications:** ✨ show each notification's icon in the panel (by [@alistair3149](https://github.com/alistair3149)) [`922a578`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/922a57808d77e5e45ac36cade24109a3068ff409)
* **notifications:** ✨ show only unread notifications in one list (by [@alistair3149](https://github.com/alistair3149)) [`5847656`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/584765633470d4fd21ba9bfa5393f7ee0bae801a)
* **preferences:** ✨ set defaults and hide entries from the preferences JSON (by [@alistair3149](https://github.com/alistair3149)) [`7d4d809`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/7d4d8093fb14ab98374778b7af99503a564024af)

#### Bug Fixes

* **commandPalette:** 🐛 announce search results to screen readers (by [@alistair3149](https://github.com/alistair3149)) [`7d760d6`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/7d760d6b358eee24e8d69f7a9327fad81b9579d8), closes [#1745](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1745)
* **commandPalette:** 🐛 cancel stale SMW queries where MediaWiki supports it (by [@alistair3149](https://github.com/alistair3149)) [`03a87e7`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/03a87e7bb44c5392e6787e3ff3c54ef49b48a633)
* **commandPalette:** 🐛 cancel stale SMW suggestion requests too (by [@alistair3149](https://github.com/alistair3149)) [`9add8ce`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/9add8ce31e359bc056c7893bbfe57bc444365371)
* **commandPalette:** 🐛 follow the reading direction when navigating with arrows (by [@alistair3149](https://github.com/alistair3149)) [`628b037`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/628b03733f864743d610a3ed4062a05762fb26e4), closes [#1741](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1741)
* **commandPalette:** 🐛 keep the palette usable with input methods and AltGr (by [@alistair3149](https://github.com/alistair3149)) [`d5c8adb`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/d5c8adbb4142328c5095cc63f02794d810458f5f)
* **commandPalette:** 🐛 recognize namespace aliases when tagging a search (by [@alistair3149](https://github.com/alistair3149)) [`868fbd4`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/868fbd4acc71dd38608cef1eb651107793cff003), closes [#1730](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1730)
* **commandPalette:** 🐛 restore palette loading after a broken style import (by [@alistair3149](https://github.com/alistair3149)) [`45ebb95`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/45ebb9522106229e8a295600b01f7a628a93ae3a)
* **commandPalette:** 🐛 stop reopening from discarding the query, and keep focus in (by [@alistair3149](https://github.com/alistair3149)) [`5d07c1d`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/5d07c1d9c2fcb7260ca32a004b5de5783d32c366), closes [#1738](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1738) [#1739](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1739)
* **header:** 🐛 close the gap above sticky table headers when the navigation auto-hides (by [@alistair3149](https://github.com/alistair3149)) [`da263be`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/da263be8357f9521dfd79eb3df82a892634de7d9), closes [#1716](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1716)
* **notifications:** 🐛 expand the panel to full width on small screens (by [@alistair3149](https://github.com/alistair3149)) [`8fe1a8c`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/8fe1a8ca6ddeba7f7a2d8a0246fe533a9b660b6e)
* **notifications:** 🐛 keep the footer reachable when the panel fails to load (by [@alistair3149](https://github.com/alistair3149)) [`73d8a5d`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/73d8a5d8d68d2168515c07c2793dac7ec1a2f486)
* **notifications:** 🐛 open the panel without a loading flash (by [@alistair3149](https://github.com/alistair3149)) [`2157d34`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/2157d345ec92b74ca38b77c2e948948d7565ff3b)
* **notifications:** 🐛 show notifications from other wikis (by [@alistair3149](https://github.com/alistair3149)) [`9e9e3d8`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/9e9e3d8c70d22eb8c17582febee68ab3b49a3c28), closes [#1751](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1751)
* **search:** 🐛 advertise the / shortcut in the search button tooltip (by [@alistair3149](https://github.com/alistair3149)) [`5d866bd`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/5d866bd632ead38339d52f9c700b86ba93b419b5), closes [#1742](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1742)
* **search:** 🐛 trigger shortcuts on the character typed, not the key position (by [@alistair3149](https://github.com/alistair3149)) [`cab46cf`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/cab46cfd6a940464d1048c7fc8df1f89efea0e74), closes [#1731](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1731)
* **SemanticResultFormats:** 🐛 restore distance filter and timeline styles (by [@alistair3149](https://github.com/alistair3149)) [`955cc07`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/955cc0762800e568a8437a8248ffd71e9b99f80b)
* **toc:** 🐛 keep the table of contents from vanishing while scrolling in Firefox (by [@alistair3149](https://github.com/alistair3149)) [`90d122e`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/90d122e693c3a3e607243998c4daa4d077a5aa4b), closes [#1175](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1175)

#### Performance Improvements

* **commandPalette:** ⚡️ open the palette faster after hovering the search button (by [@alistair3149](https://github.com/alistair3149)) [`b8874b2`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/b8874b2813c081d2be5666d5ec74702bc8c0d664)
* **commandPalette:** ⚡️ show search results sooner while typing (by [@alistair3149](https://github.com/alistair3149)) [`88aedfa`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/88aedfad1c99f426c358c2f282c70a14d1e99e8e)
* **core:** ⚡️ keep icons from re-rendering on every scroll frame (by [@alistair3149](https://github.com/alistair3149)) [`2b092c4`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/2b092c46b801ee30fa2a799cbef7125d06d6efd5)
* **core:** ⚡️ lighten the frosted glass blur to keep scrolling smooth (by [@alistair3149](https://github.com/alistair3149)) [`9eb1fc8`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/9eb1fc8cd053c38f5f9183cb450a27774fb3347e)
* **core:** ⚡️ stop sticky header toggles from recalculating the whole page (by [@alistair3149](https://github.com/alistair3149)) [`5e01b0a`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/5e01b0a87417dbd0e635cac3ddd7724d63965e83)
* **notifications:** ⚡️ stop paying twice to open the notification panel (by [@alistair3149](https://github.com/alistair3149)) [`84e61cb`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/84e61cbb81bd50e5e385da547ff3287b63e198f4)

#### Miscellaneous Chores

* 🔧 ignore the playwright-cli working directory (by [@alistair3149](https://github.com/alistair3149)) [`8dff0d6`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/8dff0d6f2a4398618a5f3753b21ccb70c5cfc86d)
* 🔧 wrap a line flagged by the 120-character sniff (by [@alistair3149](https://github.com/alistair3149)) [`aab7261`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/aab7261149b0eb54888429f5a3085065ed6c79cc)

[See all commits](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/compare/v3.19.0...v3.20.0)

## [3.19.0](/changelogs/v3.19.0) {#v3.19.0}

Jul 28, 2026

> ⚠️ **Breaking change:** The deprecated `$wgCitizenUseNewToken` config has been removed — wikis on the preview channel must set `$wgCitizenPreview = 4;` instead. Section and table markup has also changed, so custom CSS keyed on the old shape may need retargeting, and wikis that cache HTML output should purge after updating.

### Highlights

* ♿ **A more accessible skin**
  Pressing Tab now reveals a "Jump to content" link, collapsible sections can be opened from the keyboard, and screen readers hear proper names for the contents panel and navigation menus.

* ⚡ **Faster, steadier pages**
  Pages load less skin JavaScript and do less work up front, and tables and scroll boxes now settle into place as the page paints instead of shifting content around them.

### Changelog

#### Features

* ✨ add a skip link to jump straight to page content (by [@alistair3149](https://github.com/alistair3149)) [`db150a2`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/db150a20465c37060b73ee29c8fc65e8feb43707), closes [#1673](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1673)
* **overflow:** ✨ keep floated content floating when wrapped (by [@alistair3149](https://github.com/alistair3149)) [`b9f803a`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/b9f803a166e2e3377bcea716ac4200d5bbf8b373)
* **sections:** ✨ nest section markup with headings inside like Parsoid (by [@alistair3149](https://github.com/alistair3149)) [`bdf3af8`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/bdf3af8b1abb11eb89bc4d5441074911c9e6ba4e)

#### Bug Fixes

* **drawer:** 🐛 avoid a second banner landmark (by [@alistair3149](https://github.com/alistair3149)) [`78043c6`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/78043c61dd21cd570a1744beb55e1612c1015def)
* **main-page:** 🐛 render the main page header after the content (by [@alistair3149](https://github.com/alistair3149)) [`5f0ad0a`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/5f0ad0afed670101660440b13035136e156d297a)
* **menu:** 🐛 name the navigation landmarks for screen readers (by [@alistair3149](https://github.com/alistair3149)) [`3e9332f`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/3e9332f4e47d3b7c090856a853258f9eecab7506)
* **overflow:** 🐛 keep sticky headers aligned and working inside tabs (by [@alistair3149](https://github.com/alistair3149)) [`cc18f54`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/cc18f547562d09e2e112773cfd8716ebd7719e53), closes [#1097](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1097) [#1098](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1098)
* **overflow:** 🐛 stop the page shifting when tables and scroll boxes load (by [@alistair3149](https://github.com/alistair3149)) [`68d41fb`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/68d41fbb63ea16d13469cd242272242254970d58)
* **overflowElements:** 🐛 disconnect stale observers when content is replaced (by [@alistair3149](https://github.com/alistair3149)) [`8de107d`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/8de107d1bd6b3777856f271e8a84acbdeb263a23)
* **pagetools:** 🐛 stop dropdown cards being announced as landmarks (by [@alistair3149](https://github.com/alistair3149)) [`43548bf`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/43548bf28d4c796db66baf780124b13c5e8da667)
* **sections:** 🐛 hide standalone images and tables when collapsed (by [@alistair3149](https://github.com/alistair3149)) [`51fbc9a`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/51fbc9ad8ff5a9583e2d27256ecc723542ea1ddb), closes [#1693](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1693)
* **sections:** 🐛 keep sections collapsible after the content re-renders (by [@alistair3149](https://github.com/alistair3149)) [`a366667`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/a3666672abbcb1f3dbb86f1a4ee90cd7dbeee85e)
* **sections:** 🐛 make collapsing sections keyboard accessible (by [@alistair3149](https://github.com/alistair3149)) [`6464eed`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/6464eed8e12fb26b5d5b5cb2c20313e448a5f29d)
* **sections:** 🐛 support collapsible sections on Parsoid pages (by [@alistair3149](https://github.com/alistair3149)) [`169a75f`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/169a75f2146aa4159b1437c751c1771357f907a6)
* **skin:** 🐛 drop an aria-labelledby that assistive tech ignores (by [@alistair3149](https://github.com/alistair3149)) [`54b1775`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/54b1775b9cd02a0cb4ca4b77a9d7f398b3423564)
* **skinStyles:** 🐛 point dangling variable references at real tokens (by [@alistair3149](https://github.com/alistair3149)) [`5431bc8`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/5431bc87890e0b1aa0d2c380c93293ce5fd0f8c0)
* **sticky-header:** 🐛 keep cloned menus dismissable and up to date (by [@alistair3149](https://github.com/alistair3149)) [`745d74d`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/745d74d0db7731ff298bbb38789b9aa75c4dce1b), closes [#1697](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1697)
* **toc:** 🐛 give the table of contents an accessible name (by [@alistair3149](https://github.com/alistair3149)) [`68664ad`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/68664ad9365e926e020a509a95288a4bc6620194)
* **toc:** 🐛 restore the missing Back to top tooltip (by [@alistair3149](https://github.com/alistair3149)) [`d0042dc`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/d0042dcf734aebf5a0f03624103e0b5cf195b4bd)
* **tokens:** 🐛 restore the pressed icon shade on the default theme (by [@alistair3149](https://github.com/alistair3149)) [`aafbc6a`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/aafbc6a4963b97c3af676c66bd1e22ce0750cbd7)
* **tokens:** 🐛 stop Codex icons and buttons rendering dark in dark mode (by [@alistair3149](https://github.com/alistair3149)) [`2192c52`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/2192c52dfaf6579f012b5370fb4489838032c66e), closes [#1690](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1690)
* **VisualEditor:** 🐛 categoryEdit styling improvements (by [@wlft](https://github.com/wlft)) [`62ecf38`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/62ecf389c45d468843bd431cf81d0c1de74bb539)

#### Performance Improvements

* **overflowElements:** ⚡️ defer table measurement until scrolled into view (by [@alistair3149](https://github.com/alistair3149)) ([#1659](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1659)) [`2801a33`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/2801a33f8a81208783b28fbe1162b7d68b84c78d)
* **scripts:** ⚡️ defer observer setup and the GPU probe until after first paint (by [@alistair3149](https://github.com/alistair3149)) ([#1660](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/issues/1660)) [`00b8c5a`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/00b8c5a8493899c18d5a1df7c7057d2974277f65)
* **tableOfContents:** ⚡️ keep section activation from forcing page reflows (by [@alistair3149](https://github.com/alistair3149)) [`80368af`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/80368af518e47bc7ac854ef4eca39c53bc744354)
* **tableOfContents:** ⚡️ load the table of contents script only on pages that have one (by [@alistair3149](https://github.com/alistair3149)) [`9357861`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/935786124bde237d4751d195514d4671c463b486)

#### Miscellaneous Chores

* **finalize-release:** 🔧 fix the stale docs rebuild step (by [@alistair3149](https://github.com/alistair3149)) [`820a511`](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/commit/820a511dc7e4b3b518b6cca3f17a2f64e8890f53)

[See all commits](https://github.com/StarCitizenTools/mediawiki-skins-Citizen/compare/v3.18.0...v3.19.0)

## Older 3.x releases {#older-3-x}

* [3.18.0](/changelogs/v3.18.0) · Jul 16, 2026 {#v3.18.0}
* [3.17.1](/changelogs/v3.17.1) · Jun 23, 2026 {#v3.17.1}
* [3.17.0](/changelogs/v3.17.0) · Jun 4, 2026 {#v3.17.0}
* [3.16.1](/changelogs/v3.16.1) · May 15, 2026 {#v3.16.1}
* [3.16.0](/changelogs/v3.16.0) · May 12, 2026 {#v3.16.0}
* [3.15.1](/changelogs/v3.15.1) · Apr 16, 2026 {#v3.15.1}
* [3.15.0](/changelogs/v3.15.0) · Mar 25, 2026 {#v3.15.0}
* [3.14.0](/changelogs/v3.14.0) · Mar 3, 2026 {#v3.14.0}
* [3.13.0](/changelogs/v3.13.0) · Feb 3, 2026 {#v3.13.0}
* [3.12.0](/changelogs/v3.12.0) · Dec 24, 2025 {#v3.12.0}
* [3.11.0](/changelogs/v3.11.0) · Nov 27, 2025 {#v3.11.0}
* [3.10.0](/changelogs/v3.10.0) · Oct 28, 2025 {#v3.10.0}
* [3.9.0](/changelogs/v3.9.0) · Oct 17, 2025 {#v3.9.0}
* [3.8.0](/changelogs/v3.8.0) · Oct 8, 2025 {#v3.8.0}
* [3.7.0](/changelogs/v3.7.0) · Sep 22, 2025 {#v3.7.0}
* [3.6.0](/changelogs/v3.6.0) · Sep 6, 2025 {#v3.6.0}
* [3.5.0](/changelogs/v3.5.0) · Jul 21, 2025 {#v3.5.0}
* [3.4.0](/changelogs/v3.4.0) · Jul 3, 2025 {#v3.4.0}
* [3.3.2](/changelogs/v3.3.2) · Jun 12, 2025 {#v3.3.2}
* [3.3.1](/changelogs/v3.3.1) · Jun 11, 2025 {#v3.3.1}
* [3.3.0](/changelogs/v3.3.0) · Jun 7, 2025 {#v3.3.0}
* [3.2.0](/changelogs/v3.2.0) · May 19, 2025 {#v3.2.0}
* [3.1.0](/changelogs/v3.1.0) · Apr 27, 2025 {#v3.1.0}
* [3.0.0](/changelogs/v3.0.0) · Mar 28, 2025 {#v3.0.0}

## Older 2.x releases {#older-2-x}

* [2.40.2](/changelogs/v2.40.2) · Jan 1, 2025 {#v2.40.2}
* [2.40.1](/changelogs/v2.40.1) · Dec 31, 2024 {#v2.40.1}
* [2.40.0](/changelogs/v2.40.0) · Dec 31, 2024 {#v2.40.0}
* [2.39.4](/changelogs/v2.39.4) · Dec 14, 2024 {#v2.39.4}
* [2.39.3](/changelogs/v2.39.3) · Dec 3, 2024 {#v2.39.3}
* [2.39.2](/changelogs/v2.39.2) · Nov 18, 2024 {#v2.39.2}
* [2.39.1](/changelogs/v2.39.1) · Nov 16, 2024 {#v2.39.1}
* [2.39.0](/changelogs/v2.39.0) · Nov 13, 2024 {#v2.39.0}
* [2.38.3](/changelogs/v2.38.3) · Nov 6, 2024 {#v2.38.3}
* [2.38.2](/changelogs/v2.38.2) · Nov 6, 2024 {#v2.38.2}
* [2.38.1](/changelogs/v2.38.1) · Nov 6, 2024 {#v2.38.1}
* [2.38.0](/changelogs/v2.38.0) · Nov 6, 2024 {#v2.38.0}
* [2.37.0](/changelogs/v2.37.0) · Oct 25, 2024 {#v2.37.0}
* [2.36.0](/changelogs/v2.36.0) · Oct 23, 2024 {#v2.36.0}
* [2.35.0](/changelogs/v2.35.0) · Oct 22, 2024 {#v2.35.0}
* [2.34.0](/changelogs/v2.34.0) · Oct 17, 2024 {#v2.34.0}
* [2.33.0](/changelogs/v2.33.0) · Oct 15, 2024 {#v2.33.0}
* [2.32.0](/changelogs/v2.32.0) · Oct 3, 2024 {#v2.32.0}
* [2.31.0](/changelogs/v2.31.0) · Sep 28, 2024 {#v2.31.0}
* [2.30.0](/changelogs/v2.30.0) · Sep 27, 2024 {#v2.30.0}
* [2.29.0](/changelogs/v2.29.0) · Sep 13, 2024 {#v2.29.0}
* [2.28.0](/changelogs/v2.28.0) · Sep 10, 2024 {#v2.28.0}
* [2.27.0](/changelogs/v2.27.0) · Aug 19, 2024 {#v2.27.0}
* [2.26.0](/changelogs/v2.26.0) · Aug 6, 2024 {#v2.26.0}
* [2.25.0](/changelogs/v2.25.0) · Jul 19, 2024 {#v2.25.0}
* [2.24.0](/changelogs/v2.24.0) · Jul 12, 2024 {#v2.24.0}
* [2.23.0](/changelogs/v2.23.0) · Jul 9, 2024 {#v2.23.0}
* [2.22.1](/changelogs/v2.22.1) · Jul 6, 2024 {#v2.22.1}
* [2.22.0](/changelogs/v2.22.0) · Jul 6, 2024 {#v2.22.0}
* [2.21.0](/changelogs/v2.21.0) · Jul 3, 2024 {#v2.21.0}
* [2.20.0](/changelogs/v2.20.0) · Jun 30, 2024 {#v2.20.0}
* [2.19.0](/changelogs/v2.19.0) · Jun 24, 2024 {#v2.19.0}
* [2.18.1](/changelogs/v2.18.1) · Jun 14, 2024 {#v2.18.1}
* [2.18.0](/changelogs/v2.18.0) · Jun 14, 2024 {#v2.18.0}
* [2.17.2](/changelogs/v2.17.2) · Jun 12, 2024 {#v2.17.2}
* [2.17.1](/changelogs/v2.17.1) · Jun 11, 2024 {#v2.17.1}
* [2.17.0](/changelogs/v2.17.0) · Jun 11, 2024 {#v2.17.0}
* [2.16.1](/changelogs/v2.16.1) · Jun 6, 2024 {#v2.16.1}
* [2.16.0](/changelogs/v2.16.0) · Jun 1, 2024 {#v2.16.0}
* [2.15.1](/changelogs/v2.15.1) · May 28, 2024 {#v2.15.1}
* [2.15.0](/changelogs/v2.15.0) · May 27, 2024 {#v2.15.0}
* [2.14.1](/changelogs/v2.14.1) · May 25, 2024 {#v2.14.1}
* [2.14.0](/changelogs/v2.14.0) · May 25, 2024 {#v2.14.0}
* [2.13.5](/changelogs/v2.13.5) · May 9, 2024 {#v2.13.5}
* [2.13.4](/changelogs/v2.13.4) · May 9, 2024 {#v2.13.4}
* [2.13.3](/changelogs/v2.13.3) · May 6, 2024 {#v2.13.3}
* [2.13.2](/changelogs/v2.13.2) · May 3, 2024 {#v2.13.2}
* [2.13.1](/changelogs/v2.13.1) · Apr 28, 2024 {#v2.13.1}
* [2.13.0](/changelogs/v2.13.0) · Apr 26, 2024 {#v2.13.0}
* [2.12.0](/changelogs/v2.12.0) · Apr 19, 2024 {#v2.12.0}
* [2.11.1](/changelogs/v2.11.1) · Apr 6, 2024 {#v2.11.1}
* [2.11.0](/changelogs/v2.11.0) · Mar 19, 2024 {#v2.11.0}
* [2.10.1](/changelogs/v2.10.1) · Mar 11, 2024 {#v2.10.1}
* [2.10.0](/changelogs/v2.10.0) · Feb 26, 2024 {#v2.10.0}
* [2.9.1](/changelogs/v2.9.1) · Feb 4, 2024 {#v2.9.1}
* [2.9.0](/changelogs/v2.9.0) · Dec 14, 2023 {#v2.9.0}
* [2.8.5](/changelogs/v2.8.5) · Nov 16, 2023 {#v2.8.5}
* [2.8.4](/changelogs/v2.8.4) · Nov 3, 2023 {#v2.8.4}
* [2.8.3](/changelogs/v2.8.3) · Sep 11, 2023 {#v2.8.3}
* [2.8.2](/changelogs/v2.8.2) · Sep 6, 2023 {#v2.8.2}
* [2.8.1](/changelogs/v2.8.1) · Aug 26, 2023 {#v2.8.1}
* [2.8.0](/changelogs/v2.8.0) · Aug 24, 2023 {#v2.8.0}
* [2.7.11](/changelogs/v2.7.11) · Aug 7, 2023 {#v2.7.11}
* [2.7.10](/changelogs/v2.7.10) · Aug 4, 2023 {#v2.7.10}
* [2.7.9](/changelogs/v2.7.9) · Aug 4, 2023 {#v2.7.9}
* [2.7.8](/changelogs/v2.7.8) · Aug 4, 2023 {#v2.7.8}
* [2.7.7](/changelogs/v2.7.7) · Aug 3, 2023 {#v2.7.7}
* [2.7.6](/changelogs/v2.7.6) · Jul 30, 2023 {#v2.7.6}
* [2.7.5](/changelogs/v2.7.5) · Jul 17, 2023 {#v2.7.5}
* [2.7.4](/changelogs/v2.7.4) · Jul 16, 2023 {#v2.7.4}
* [2.7.3](/changelogs/v2.7.3) · Jul 15, 2023 {#v2.7.3}
* [2.7.2](/changelogs/v2.7.2) · Jul 14, 2023 {#v2.7.2}
* [2.7.1](/changelogs/v2.7.1) · Jul 11, 2023 {#v2.7.1}
* [2.7.0](/changelogs/v2.7.0) · Jul 10, 2023 {#v2.7.0}
* [2.6.6](/changelogs/v2.6.6) · Jul 5, 2023 {#v2.6.6}
* [2.6.5](/changelogs/v2.6.5) · Jul 5, 2023 {#v2.6.5}
* [2.6.4](/changelogs/v2.6.4) · Jun 20, 2023 {#v2.6.4}
* [2.6.3](/changelogs/v2.6.3) · Jun 10, 2023 {#v2.6.3}
* [2.6.2](/changelogs/v2.6.2) · Jun 4, 2023 {#v2.6.2}
* [2.6.1](/changelogs/v2.6.1) · Jun 1, 2023 {#v2.6.1}
* [2.6.0](/changelogs/v2.6.0) · May 23, 2023 {#v2.6.0}
* [2.5.2](/changelogs/v2.5.2) · May 6, 2023 {#v2.5.2}
* [2.5.1](/changelogs/v2.5.1) · May 1, 2023 {#v2.5.1}
* [2.5.0](/changelogs/v2.5.0) · May 1, 2023 {#v2.5.0}
* [2.4.4](/changelogs/v2.4.4) · Apr 3, 2023 {#v2.4.4}
* [2.4.3](/changelogs/v2.4.3) · Mar 20, 2023 {#v2.4.3}
* [2.4.2](/changelogs/v2.4.2) · Feb 22, 2023 {#v2.4.2}
* [2.4.1](/changelogs/v2.4.1) · Feb 15, 2023 {#v2.4.1}
* [2.4.0](/changelogs/v2.4.0) · Feb 6, 2023 {#v2.4.0}
* [2.3.6](/changelogs/v2.3.6) · Jan 27, 2023 {#v2.3.6}
* [2.3.5](/changelogs/v2.3.5) · Jan 21, 2023 {#v2.3.5}
* [2.3.4](/changelogs/v2.3.4) · Jan 17, 2023 {#v2.3.4}
* [2.3.3](/changelogs/v2.3.3) · Jan 17, 2023 {#v2.3.3}
* [2.3.2](/changelogs/v2.3.2) · Jan 12, 2023 {#v2.3.2}
* [2.3.1](/changelogs/v2.3.1) · Jan 5, 2023 {#v2.3.1}
* [2.3.0](/changelogs/v2.3.0) · Dec 14, 2022 {#v2.3.0}
* [2.2.0](/changelogs/v2.2.0) · Dec 8, 2022 {#v2.2.0}
* [2.1.0](/changelogs/v2.1.0) · Dec 2, 2022 {#v2.1.0}
* [2.0.1](/changelogs/v2.0.1) · Nov 22, 2022 {#v2.0.1}
* [2.0.0](/changelogs/v2.0.0) · Nov 21, 2022 {#v2.0.0}
* [2.0.0-beta.4](/changelogs/v2.0.0-beta.4) · Nov 21, 2022 {#v2.0.0-beta.4}
* [2.0.0-beta.3](/changelogs/v2.0.0-beta.3) · Oct 28, 2022 {#v2.0.0-beta.3}
* [2.0.0-beta.2](/changelogs/v2.0.0-beta.2) · Oct 22, 2022 {#v2.0.0-beta.2}
* [2.0.0-beta.1](/changelogs/v2.0.0-beta.1) · Oct 5, 2022 {#v2.0.0-beta.1}
* [2.0.0-beta.0](/changelogs/v2.0.0-beta.0) · Oct 2, 2022 {#v2.0.0-beta.0}
* [2.0.0-alpha.2](/changelogs/v2.0.0-alpha.2) · Oct 1, 2022 {#v2.0.0-alpha.2}
* [2.0.0-alpha.1](/changelogs/v2.0.0-alpha.1) · Sep 30, 2022 {#v2.0.0-alpha.1}

## Older 1.x releases {#older-1-x}

* [1.17.9](/changelogs/v1.17.9) · Sep 28, 2022 {#v1.17.9}
* [1.17.8](/changelogs/v1.17.8) · Jul 16, 2022 {#v1.17.8}
* [1.17.7](/changelogs/v1.17.7) · Jun 21, 2022 {#v1.17.7}
* [1.17.6](/changelogs/v1.17.6) · Jun 7, 2022 {#v1.17.6}
* [1.17.5](/changelogs/v1.17.5) · Jun 2, 2022 {#v1.17.5}
* [1.17.4](/changelogs/v1.17.4) · May 26, 2022 {#v1.17.4}
* [1.17.3](/changelogs/v1.17.3) · May 23, 2022 {#v1.17.3}
* [1.17.2](/changelogs/v1.17.2) · May 18, 2022 {#v1.17.2}
* [1.17.1](/changelogs/v1.17.1) · May 18, 2022 {#v1.17.1}
* [1.17.0](/changelogs/v1.17.0) · May 17, 2022 {#v1.17.0}
* [1.16.1](/changelogs/v1.16.1) · May 13, 2022 {#v1.16.1}
* [1.16.0](/changelogs/v1.16.0) · May 10, 2022 {#v1.16.0}
* [1.15.0](/changelogs/v1.15.0) · May 2, 2022 {#v1.15.0}
* [1.14.1](/changelogs/v1.14.1) · Apr 28, 2022 {#v1.14.1}
* [1.14.0](/changelogs/v1.14.0) · Apr 27, 2022 {#v1.14.0}
* [1.13.0](/changelogs/v1.13.0) · Apr 26, 2022 {#v1.13.0}
* [1.10.0](/changelogs/v1.10.0) · Aug 26, 2021 {#v1.10.0}
* [1.9.5](/changelogs/v1.9.5) · Aug 5, 2021 {#v1.9.5}
* [1.9.4](/changelogs/v1.9.4) · Jul 30, 2021 {#v1.9.4}
