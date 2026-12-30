---
url: /reference/hooks.md
description: JavaScript hooks provided by Citizen for extensions and gadgets
---

# Hooks

Citizen fires several [`mw.hook`](https://doc.wikimedia.org/mediawiki-core/REL1_47/js/mw.html#.hook) events that extensions, gadgets, and user scripts can subscribe to. This page is a quick reference — see the linked feature pages for full details and examples.

## Hook reference

| Hook | Parameters | Description |
| :--- | :--- | :--- |
| `citizen.commandPalette.register` | `{ register }` | Register custom modes and commands in the [command palette](/features/command-palette#extending-the-command-palette). `register( entry )` accepts a mode or command object. |
| `citizen.pageAside.register` | `{ register }` | Add a panel to the [page column](/features/page-column#javascript-api). `register( definition )` takes `{ id, label, placement, order }`, where `placement` is `'flow'` (default) or `'sticky'`, and returns the panel's body element, or `null`. |
| `citizen.preferences.register` | `register` | Register custom sections and preferences in the [preferences panel](/features/preferences#javascript-api). `register( config )` accepts a config object with `sections` and `preferences`. |
| `citizen.preferences.changed` | `featureName, value` | Fired when a user changes a preference. Use this to [react to changes](/features/preferences#reacting-to-a-preference) in real time. |

## Usage pattern

All Citizen hooks follow the standard `mw.hook` pattern:

```js
mw.hook( 'citizen.commandPalette.register' ).add( function ( data ) {
    data.register( myEntry );
} );
```

```js
mw.hook( 'citizen.preferences.register' ).add( function ( register ) {
    register( myConfig );
} );
```

```js
mw.hook( 'citizen.preferences.changed' ).add( function ( featureName, value ) {
    if ( featureName === 'my-feature' ) {
        // React to the change
    }
} );
```

```js
mw.hook( 'citizen.pageAside.register' ).add( function ( data ) {
    var body = data.register( { id: 'my-panel', label: 'My panel' } );
    if ( body ) {
        body.appendChild( myContent );
    }
} );
```

## Timing

`mw.hook` replays previously fired data to late subscribers. You don't need to worry about load order — your `.add()` callback will receive the data regardless of whether the firing module has loaded yet.

## Removed hooks

| Hook | Removed in | Replacement |
| :--- | :--- | :--- |
| `skins.citizen.commandPalette.registerCommand` | 4.0 | [`citizen.commandPalette.register`](/features/command-palette#migration-from-previous-api) |

A handler on a removed hook never runs. See the [migration guide](/features/command-palette#migration-from-previous-api) for details.
