---
url: /v4.0/customization/recipes.md
description: Common customizations and CSS snippets for Citizen
---

# Recipes

Quick snippets and examples for common Citizen customizations. CSS recipes go in `MediaWiki:Citizen.css`, and for theme selectors, see the [theming reference](/customization/theming#themes).

## Change the primary color

Citizen uses OKLCH for its accent color, so you only need to adjust the hue. This example sets it to purple in every theme:

```css
:root {
    --color-primary-oklch__h: 301.11;
}
```

To change it in one theme only, use that theme's [selector](/customization/theming#themes) instead. The automatic theme also needs a media query, so the change applies when the device is in dark mode:

```css
:root.skin-theme-clientpref-night {
    --color-primary-oklch__h: 301.11;
}

@media screen and (prefers-color-scheme: dark) {
    :root.skin-theme-clientpref-os {
        --color-primary-oklch__h: 301.11;
    }
}
```

## Turn off image hover zoom

Images slightly scale up on hover by default. To keep them static:

```css
:root {
    --transform-image-hover: none;
}
```

## Turn off backdrop blur

Overlays like dropdowns and the command palette apply a subtle blur to the content behind them. To disable it:

```css
:root {
    --backdrop-filter-blur: none;
}
```

## Turn off frosted glass

The sticky header and some overlays use a frosted glass effect — a heavier blur combined with transparency. To make them fully opaque instead:

```css
:root {
    --backdrop-filter-frosted-glass: none;
    --opacity-glass: 1;
}
```

## Add a button to the header

To link to your community from the header, add a button to `.citizen-header__extra` in `MediaWiki:Citizen.js`. The group is empty by default and sits next to the menu button:

```js
$( () => {
  const button = document.createElement( 'a' );
  button.className = 'citizen-cdx-button--size-large cdx-button cdx-button--fake-button cdx-button--fake-button--enabled cdx-button--weight-quiet cdx-button--icon-only';
  button.href = 'https://discord.gg/example';
  button.title = 'Discord';
  button.innerHTML = '<span class="citizen-ui-icon header-icon-discord"></span><span>Discord</span>';
  document.querySelector( '.citizen-header__extra' ).append( button );
} );
```

Then upload a single-color SVG and set it as the icon in `MediaWiki:Citizen.css`. It takes the color of the other header icons:

```css
.header-icon-discord::before {
    mask-image: url( /images/a/ab/Discord.svg );
}
```

Citizen hides the buttons that don't fit. With notifications showing, a 360px wide phone has room for one, and a 320px one has none. Add the link to the [main menu](../features/site-column.md#customize-the-menu) too, so everyone can reach it.

## Show recent changes in the site column

This adds a [panel](../features/panels.md) with the five pages changed last, below the main menu. Add it to `MediaWiki:Citizen.js`. The script waits until the reader sees the panel, because the site column can be closed:

```js
mw.hook( 'citizen.panels.register' ).add( ( { register } ) => {
  const body = register( { id: 'mywiki-recent', label: 'Recent changes', column: 'site' } );
  if ( !body ) {
    return;
  }

  const showChanges = async () => {
    await mw.loader.using( 'mediawiki.api' );
    const { query } = await new mw.Api().get( {
      action: 'query',
      list: 'recentchanges',
      rcprop: 'title|user',
      rcnamespace: 0,
      rctype: 'edit|new',
      rcshow: '!bot',
      rctoponly: true,
      rclimit: 5,
      maxage: 120,
      smaxage: 120,
      formatversion: 2
    } );
    if ( query.recentchanges.length === 0 ) {
      body.parentElement.remove();
      return;
    }
    body.append( ...query.recentchanges.map( ( { title, user } ) => {
      const link = document.createElement( 'a' );
      link.className = 'citizen-panel__link cdx-button cdx-button--fake-button cdx-button--fake-button--enabled cdx-button--weight-quiet';
      link.href = mw.util.getUrl( title );
      // Missing when an admin has hidden it
      link.title = user || '';
      link.textContent = title;
      return link;
    } ) );
  };

  const observer = new IntersectionObserver( ( entries ) => {
    if ( entries.some( ( { isIntersecting } ) => isIntersecting ) ) {
      observer.disconnect();
      showChanges().catch( () => body.parentElement.remove() );
    }
  } );
  observer.observe( body );
} );
```

To change what it lists, see the [`recentchanges` API](https://www.mediawiki.org/wiki/API:RecentChanges).

## Remove or modify preferences

Admins can remove or customize any built-in preference through `MediaWiki:Citizen-preferences.json`. See the [preferences documentation](/features/preferences) for the full schema.

For example, to keep only light and dark in the theme switcher (removing automatic mode):

```json
{
  "preferences": {
    "skin-theme": {
      "options": [
        { "value": "day", "labelMsg": "citizen-theme-day-label" },
        { "value": "night", "labelMsg": "citizen-theme-night-label" }
      ],
      "columns": 2
    }
  }
}
```

To hide a preference from the panel entirely, set it to `null`:

```json
{
  "preferences": {
    "citizen-feature-image-dimming": null,
    "citizen-feature-autohide-navigation": null
  }
}
```

## Force a theme site-wide

To lock everyone into a single theme, give `skin-theme` a default and hide the picker by editing `MediaWiki:Citizen-preferences.json`:

```json
{
  "preferences": {
    "skin-theme": {
      "default": "night",
      "hidden": true
    }
  }
}
```

`default` makes the theme apply to everyone who hasn't chosen one, and `hidden` removes the picker so nobody can.

::: warning
Users who picked a different theme before you applied this change have it stored in their browser's local storage. They'll keep seeing their old choice until they clear site data — local storage doesn't expire on its own. New visitors get the forced theme immediately.
:::

## Point the upload link somewhere else

The "Upload file" link Citizen shows in the sidebar is the one MediaWiki builds, so [`$wgUploadNavigationUrl`](https://www.mediawiki.org/wiki/Manual:$wgUploadNavigationUrl) decides where it goes. Use it to send people to UploadWizard, a shared repository like Commons, or your own upload guide:

```php [LocalSettings.php]
$wgUploadNavigationUrl = '/wiki/Special:UploadWizard';
```

Leave it unset and the link points at `Special:Upload`, and only appears for people who are actually allowed to upload. Setting it shows the link to everyone, since MediaWiki can't know what permissions the destination needs.

Which sidebar menu the link sits in is up to [`$wgCitizenGlobalToolsPortlet`](../config/index.md#wgcitizenglobaltoolsportlet).
