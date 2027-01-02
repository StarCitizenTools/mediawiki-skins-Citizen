---
title: Colors
description: The color variables to use in templates and site CSS, with their light and dark values
---

# Colors

Citizen provides its colors as CSS variables. Use them in templates and in `MediaWiki:Citizen.css` instead of fixed colors, and your styles will fit every theme, including the ones your wiki adds.

```css
.my-notice {
    color: var( --color-base );
    background-color: var( --background-color-neutral-subtle );
    border: 1px solid var( --border-color-base );
}
```

Each token below shows its light color, then its dark one. The copy button gives you the whole `var()`, ready to paste. Pick a token by what it's for and not by how it looks, because its color can change with the theme.

::: tip
Want to change these colors across your wiki? See [Theming](/customization/theming#colors).
:::

## Text

| Token | Use it for |
| :--- | :--- |
| <ColorToken>`--color-base`</ColorToken> | Body text. |
| <ColorToken>`--color-emphasized`</ColorToken> | Titles and anything that should stand out. |
| <ColorToken>`--color-subtle`</ColorToken> | Captions, dates and other secondary text. |
| <ColorToken>`--color-placeholder`</ColorToken> | Placeholder text in an input. |
| <ColorToken>`--color-disabled`</ColorToken> | Text in a control that is turned off. |
| <ColorToken on="--background-color-progressive">`--color-inverted-primary`</ColorToken> | Text on a filled accent background. |
| <ColorToken on="--background-color-destructive">`--color-inverted-fixed`</ColorToken> | Text on a filled background that is dark in every theme. |

### Links

| Token | Use it for |
| :--- | :--- |
| <ColorToken>`--color-link`</ColorToken> | Links. |
| <ColorToken>`--color-link--hover`</ColorToken> | Links, while the pointer is over them. |
| <ColorToken>`--color-link--active`</ColorToken> | Links, while they are pressed. |
| <ColorToken>`--color-link-red`</ColorToken> | Links to pages that don't exist. |
| <ColorToken>`--color-link-red--hover`</ColorToken> | The same, while the pointer is over them. |
| <ColorToken>`--color-link-red--active`</ColorToken> | The same, while they are pressed. |

### Status text

| Token | Use it for |
| :--- | :--- |
| <ColorToken>`--color-progressive`</ColorToken> | Accent text, such as the label of a main action or a selected item. |
| <ColorToken>`--color-destructive`</ColorToken> | Actions that delete or can't be undone. |
| <ColorToken>`--color-error`</ColorToken> | Errors. |
| <ColorToken>`--color-warning`</ColorToken> | Warnings. |
| <ColorToken>`--color-success`</ColorToken> | Success messages. |

## Backgrounds

| Token | Use it for |
| :--- | :--- |
| <ColorToken>`--background-color-base`</ColorToken> | The page, and anything that should blend into it. |
| <ColorToken>`--background-color-neutral-subtle`</ColorToken> | Boxes that stand out a little, such as infoboxes and notices. |
| <ColorToken>`--background-color-neutral`</ColorToken> | Boxes that stand out more, such as table headers. |
| <ColorToken>`--background-color-interactive`</ColorToken> | Buttons and other controls. |
| <ColorToken>`--background-color-interactive--hover`</ColorToken> | The same, while the pointer is over it. |
| <ColorToken>`--background-color-interactive--active`</ColorToken> | The same, while it is pressed. |
| <ColorToken>`--background-color-interactive-subtle`</ColorToken> | Quieter controls, such as cards and rows you can click. |
| <ColorToken>`--background-color-interactive-subtle--hover`</ColorToken> | The same, while the pointer is over it. |
| <ColorToken>`--background-color-interactive-subtle--active`</ColorToken> | The same, while it is pressed. |
| <ColorToken>`--background-color-button-quiet--hover`</ColorToken> | A control with no background of its own, while the pointer is over it. |
| <ColorToken>`--background-color-button-quiet--active`</ColorToken> | The same, while it is pressed. |
| <ColorToken>`--background-color-disabled`</ColorToken> | A control that is turned off. |

Already using `--color-surface-*` in your templates? It still works, but those colors are meant for Citizen's own interface. Use the ones above for anything new.

### Filled backgrounds

Strong colors that stay the same in every theme. Put `--color-inverted-primary` or `--color-inverted-fixed` text on them.

| Token | Use it for |
| :--- | :--- |
| <ColorToken>`--background-color-progressive`</ColorToken> | The main action. |
| <ColorToken>`--background-color-progressive--hover`</ColorToken> | The same, while the pointer is over it. |
| <ColorToken>`--background-color-progressive--active`</ColorToken> | The same, while it is pressed. |
| <ColorToken>`--background-color-destructive`</ColorToken> | Actions that delete or can't be undone. |
| <ColorToken>`--background-color-destructive--hover`</ColorToken> | The same, while the pointer is over it. |
| <ColorToken>`--background-color-destructive--active`</ColorToken> | The same, while it is pressed. |

### Status backgrounds

Soft tints for messages and highlights. They pair with the status text and border colors.

| Token | Use it for |
| :--- | :--- |
| <ColorToken>`--background-color-progressive-subtle`</ColorToken> | Selected items and information. |
| <ColorToken>`--background-color-error-subtle`</ColorToken> | Errors. |
| <ColorToken>`--background-color-warning-subtle`</ColorToken> | Warnings. |
| <ColorToken>`--background-color-success-subtle`</ColorToken> | Success messages. |
| <ColorToken>`--background-color-content-added`</ColorToken> | Added content, as in a diff. |
| <ColorToken>`--background-color-content-removed`</ColorToken> | Removed content, as in a diff. |

## Borders

| Token | Use it for |
| :--- | :--- |
| <ColorToken>`--border-color-base`</ColorToken> | Most borders. |
| <ColorToken>`--border-color-subtle`</ColorToken> | Borders that should be barely visible. |
| <ColorToken>`--border-color-interactive`</ColorToken> | Inputs, buttons and other controls. |
| <ColorToken>`--border-color-interactive--hover`</ColorToken> | The same, while the pointer is over it. |
| <ColorToken>`--border-color-interactive--active`</ColorToken> | The same, while it is pressed. |
| <ColorToken>`--border-color-progressive`</ColorToken> | Selected items. |
| <ColorToken>`--border-color-progressive--focus`</ColorToken> | The control that has keyboard focus. |
| <ColorToken>`--border-color-error`</ColorToken> | Errors. |
| <ColorToken>`--border-color-warning`</ColorToken> | Warnings. |
| <ColorToken>`--border-color-success`</ColorToken> | Success messages. |

## Color options

Use these when color tells things apart rather than showing a status, as in labels, charts and navigation boxes. Each color comes as a text, background and border token.

| Text | Background | Border |
| :--- | :--- | :--- |
| <ColorToken>`--color-option-red`</ColorToken> | <ColorToken>`--background-color-option-red`</ColorToken> | <ColorToken>`--border-color-option-red`</ColorToken> |
| <ColorToken>`--color-option-orange`</ColorToken> | <ColorToken>`--background-color-option-orange`</ColorToken> | <ColorToken>`--border-color-option-orange`</ColorToken> |
| <ColorToken>`--color-option-yellow`</ColorToken> | <ColorToken>`--background-color-option-yellow`</ColorToken> | <ColorToken>`--border-color-option-yellow`</ColorToken> |
| <ColorToken>`--color-option-lime`</ColorToken> | <ColorToken>`--background-color-option-lime`</ColorToken> | <ColorToken>`--border-color-option-lime`</ColorToken> |
| <ColorToken>`--color-option-green`</ColorToken> | <ColorToken>`--background-color-option-green`</ColorToken> | <ColorToken>`--border-color-option-green`</ColorToken> |
| <ColorToken>`--color-option-blue`</ColorToken> | <ColorToken>`--background-color-option-blue`</ColorToken> | <ColorToken>`--border-color-option-blue`</ColorToken> |
| <ColorToken>`--color-option-purple`</ColorToken> | <ColorToken>`--background-color-option-purple`</ColorToken> | <ColorToken>`--border-color-option-purple`</ColorToken> |
| <ColorToken>`--color-option-pink`</ColorToken> | <ColorToken>`--background-color-option-pink`</ColorToken> | <ColorToken>`--border-color-option-pink`</ColorToken> |
| <ColorToken>`--color-option-maroon`</ColorToken> | <ColorToken>`--background-color-option-maroon`</ColorToken> | <ColorToken>`--border-color-option-maroon`</ColorToken> |

## Palette

The tokens above get their colors from these. A palette color doesn't switch between light and dark, so use one only when no token above fits, and give both sides with `light-dark()`:

```css
.my-banner {
    background-color: light-dark(
        var( --color-primary-100 ),
        var( --color-primary-900 )
    );
}
```

### Main colors

- **Neutral** is for backgrounds and text. [Change it](/customization/theming#neutral-colors) to recolor the whole interface. The Black theme has its own set.
- **Primary** is the accent. Its hue is [the easiest thing to change](/customization/theming#primary-color) on your wiki.
- **Gray** is for borders.

| Neutral | Primary | Gray |
| :--- | :--- | :--- |
| <ColorToken>`--color-neutral-0`</ColorToken> | | |
| <ColorToken>`--color-neutral-50`</ColorToken> | <ColorToken>`--color-primary-50`</ColorToken> | <ColorToken>`--color-gray-50`</ColorToken> |
| <ColorToken>`--color-neutral-100`</ColorToken> | <ColorToken>`--color-primary-100`</ColorToken> | <ColorToken>`--color-gray-100`</ColorToken> |
| <ColorToken>`--color-neutral-200`</ColorToken> | <ColorToken>`--color-primary-200`</ColorToken> | <ColorToken>`--color-gray-200`</ColorToken> |
| <ColorToken>`--color-neutral-300`</ColorToken> | <ColorToken>`--color-primary-300`</ColorToken> | <ColorToken>`--color-gray-300`</ColorToken> |
| <ColorToken>`--color-neutral-400`</ColorToken> | <ColorToken>`--color-primary-400`</ColorToken> | <ColorToken>`--color-gray-400`</ColorToken> |
| <ColorToken>`--color-neutral-500`</ColorToken> | <ColorToken>`--color-primary-500`</ColorToken> | <ColorToken>`--color-gray-500`</ColorToken> |
| <ColorToken>`--color-neutral-600`</ColorToken> | <ColorToken>`--color-primary-600`</ColorToken> | <ColorToken>`--color-gray-600`</ColorToken> |
| <ColorToken>`--color-neutral-700`</ColorToken> | <ColorToken>`--color-primary-700`</ColorToken> | <ColorToken>`--color-gray-700`</ColorToken> |
| <ColorToken>`--color-neutral-800`</ColorToken> | <ColorToken>`--color-primary-800`</ColorToken> | <ColorToken>`--color-gray-800`</ColorToken> |
| <ColorToken>`--color-neutral-900`</ColorToken> | <ColorToken>`--color-primary-900`</ColorToken> | <ColorToken>`--color-gray-900`</ColorToken> |
| <ColorToken>`--color-neutral-1000`</ColorToken> | <ColorToken>`--color-primary-1000`</ColorToken> | <ColorToken>`--color-gray-1000`</ColorToken> |

### Status colors

| Red | Yellow | Green |
| :--- | :--- | :--- |
| <ColorToken>`--color-red-50`</ColorToken> | <ColorToken>`--color-yellow-50`</ColorToken> | <ColorToken>`--color-green-50`</ColorToken> |
| <ColorToken>`--color-red-100`</ColorToken> | <ColorToken>`--color-yellow-100`</ColorToken> | <ColorToken>`--color-green-100`</ColorToken> |
| <ColorToken>`--color-red-200`</ColorToken> | <ColorToken>`--color-yellow-200`</ColorToken> | <ColorToken>`--color-green-200`</ColorToken> |
| <ColorToken>`--color-red-300`</ColorToken> | <ColorToken>`--color-yellow-300`</ColorToken> | <ColorToken>`--color-green-300`</ColorToken> |
| <ColorToken>`--color-red-400`</ColorToken> | <ColorToken>`--color-yellow-400`</ColorToken> | <ColorToken>`--color-green-400`</ColorToken> |
| <ColorToken>`--color-red-500`</ColorToken> | <ColorToken>`--color-yellow-500`</ColorToken> | <ColorToken>`--color-green-500`</ColorToken> |
| <ColorToken>`--color-red-600`</ColorToken> | <ColorToken>`--color-yellow-600`</ColorToken> | <ColorToken>`--color-green-600`</ColorToken> |
| <ColorToken>`--color-red-700`</ColorToken> | <ColorToken>`--color-yellow-700`</ColorToken> | <ColorToken>`--color-green-700`</ColorToken> |
| <ColorToken>`--color-red-800`</ColorToken> | <ColorToken>`--color-yellow-800`</ColorToken> | <ColorToken>`--color-green-800`</ColorToken> |
| <ColorToken>`--color-red-900`</ColorToken> | <ColorToken>`--color-yellow-900`</ColorToken> | <ColorToken>`--color-green-900`</ColorToken> |
| <ColorToken>`--color-red-950`</ColorToken> | <ColorToken>`--color-yellow-950`</ColorToken> | <ColorToken>`--color-green-950`</ColorToken> |
| <ColorToken>`--color-red-1000`</ColorToken> | <ColorToken>`--color-yellow-1000`</ColorToken> | <ColorToken>`--color-green-1000`</ColorToken> |

### Other colors

Blue stays the same when your wiki changes its accent. For the accent, use primary.

| Orange | Lime | Blue |
| :--- | :--- | :--- |
| <ColorToken>`--color-orange-50`</ColorToken> | <ColorToken>`--color-lime-50`</ColorToken> | <ColorToken>`--color-blue-50`</ColorToken> |
| <ColorToken>`--color-orange-100`</ColorToken> | <ColorToken>`--color-lime-100`</ColorToken> | <ColorToken>`--color-blue-100`</ColorToken> |
| <ColorToken>`--color-orange-200`</ColorToken> | <ColorToken>`--color-lime-200`</ColorToken> | <ColorToken>`--color-blue-200`</ColorToken> |
| <ColorToken>`--color-orange-300`</ColorToken> | <ColorToken>`--color-lime-300`</ColorToken> | <ColorToken>`--color-blue-300`</ColorToken> |
| <ColorToken>`--color-orange-400`</ColorToken> | <ColorToken>`--color-lime-400`</ColorToken> | <ColorToken>`--color-blue-400`</ColorToken> |
| <ColorToken>`--color-orange-500`</ColorToken> | <ColorToken>`--color-lime-500`</ColorToken> | <ColorToken>`--color-blue-500`</ColorToken> |
| <ColorToken>`--color-orange-600`</ColorToken> | <ColorToken>`--color-lime-600`</ColorToken> | <ColorToken>`--color-blue-600`</ColorToken> |
| <ColorToken>`--color-orange-700`</ColorToken> | <ColorToken>`--color-lime-700`</ColorToken> | <ColorToken>`--color-blue-700`</ColorToken> |
| <ColorToken>`--color-orange-800`</ColorToken> | <ColorToken>`--color-lime-800`</ColorToken> | <ColorToken>`--color-blue-800`</ColorToken> |
| <ColorToken>`--color-orange-900`</ColorToken> | <ColorToken>`--color-lime-900`</ColorToken> | <ColorToken>`--color-blue-900`</ColorToken> |
| <ColorToken>`--color-orange-1000`</ColorToken> | <ColorToken>`--color-lime-1000`</ColorToken> | <ColorToken>`--color-blue-1000`</ColorToken> |

| Purple | Pink | Maroon |
| :--- | :--- | :--- |
| <ColorToken>`--color-purple-50`</ColorToken> | <ColorToken>`--color-pink-50`</ColorToken> | <ColorToken>`--color-maroon-50`</ColorToken> |
| <ColorToken>`--color-purple-100`</ColorToken> | <ColorToken>`--color-pink-100`</ColorToken> | <ColorToken>`--color-maroon-100`</ColorToken> |
| <ColorToken>`--color-purple-200`</ColorToken> | <ColorToken>`--color-pink-200`</ColorToken> | <ColorToken>`--color-maroon-200`</ColorToken> |
| <ColorToken>`--color-purple-300`</ColorToken> | <ColorToken>`--color-pink-300`</ColorToken> | <ColorToken>`--color-maroon-300`</ColorToken> |
| <ColorToken>`--color-purple-400`</ColorToken> | <ColorToken>`--color-pink-400`</ColorToken> | <ColorToken>`--color-maroon-400`</ColorToken> |
| <ColorToken>`--color-purple-500`</ColorToken> | <ColorToken>`--color-pink-500`</ColorToken> | <ColorToken>`--color-maroon-500`</ColorToken> |
| <ColorToken>`--color-purple-600`</ColorToken> | <ColorToken>`--color-pink-600`</ColorToken> | <ColorToken>`--color-maroon-600`</ColorToken> |
| <ColorToken>`--color-purple-700`</ColorToken> | <ColorToken>`--color-pink-700`</ColorToken> | <ColorToken>`--color-maroon-700`</ColorToken> |
| <ColorToken>`--color-purple-800`</ColorToken> | <ColorToken>`--color-pink-800`</ColorToken> | <ColorToken>`--color-maroon-800`</ColorToken> |
| <ColorToken>`--color-purple-900`</ColorToken> | <ColorToken>`--color-pink-900`</ColorToken> | <ColorToken>`--color-maroon-900`</ColorToken> |
| <ColorToken>`--color-purple-1000`</ColorToken> | <ColorToken>`--color-pink-1000`</ColorToken> | <ColorToken>`--color-maroon-1000`</ColorToken> |

## Codex tokens

Citizen also sets the rest of Codex's color tokens, so what you find in the [Codex documentation](https://doc.wikimedia.org/codex/latest/design-tokens/color.html) works here too. The colors can differ, because Citizen has its own palette.
