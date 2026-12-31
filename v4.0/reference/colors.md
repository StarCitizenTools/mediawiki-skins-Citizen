---
url: /v4.0/reference/colors.md
description: >-
  The color variables to use in templates and site CSS, with their light and
  dark values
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
| `--color-base` | Body text. |
| `--color-emphasized` | Titles and anything that should stand out. |
| `--color-subtle` | Captions, dates and other secondary text. |
| `--color-placeholder` | Placeholder text in an input. |
| `--color-disabled` | Text in a control that is turned off. |
| `--color-inverted-primary` | Text on a filled accent background. |
| `--color-inverted-fixed` | Text on a filled background that is dark in every theme. |

### Links

| Token | Use it for |
| :--- | :--- |
| `--color-link` | Links. |
| `--color-link--hover` | Links, while the pointer is over them. |
| `--color-link--active` | Links, while they are pressed. |
| `--color-link-red` | Links to pages that don't exist. |
| `--color-link-red--hover` | The same, while the pointer is over them. |
| `--color-link-red--active` | The same, while they are pressed. |

### Status text

| Token | Use it for |
| :--- | :--- |
| `--color-progressive` | Accent text, such as the label of a main action or a selected item. |
| `--color-destructive` | Actions that delete or can't be undone. |
| `--color-error` | Errors. |
| `--color-warning` | Warnings. |
| `--color-success` | Success messages. |

## Backgrounds

| Token | Use it for |
| :--- | :--- |
| `--background-color-base` | The page, and anything that should blend into it. |
| `--background-color-neutral-subtle` | Boxes that stand out a little, such as infoboxes and notices. |
| `--background-color-neutral` | Boxes that stand out more, such as table headers. |
| `--background-color-interactive` | Buttons and other controls. |
| `--background-color-interactive--hover` | The same, while the pointer is over it. |
| `--background-color-interactive--active` | The same, while it is pressed. |
| `--background-color-interactive-subtle` | Quieter controls, such as cards and rows you can click. |
| `--background-color-interactive-subtle--hover` | The same, while the pointer is over it. |
| `--background-color-interactive-subtle--active` | The same, while it is pressed. |
| `--background-color-button-quiet--hover` | A control with no background of its own, while the pointer is over it. |
| `--background-color-button-quiet--active` | The same, while it is pressed. |
| `--background-color-disabled` | A control that is turned off. |

Already using `--color-surface-*` in your templates? It still works, but those colors are meant for Citizen's own interface. Use the ones above for anything new.

### Filled backgrounds

Strong colors that stay the same in every theme. Put `--color-inverted-primary` or `--color-inverted-fixed` text on them.

| Token | Use it for |
| :--- | :--- |
| `--background-color-progressive` | The main action. |
| `--background-color-progressive--hover` | The same, while the pointer is over it. |
| `--background-color-progressive--active` | The same, while it is pressed. |
| `--background-color-destructive` | Actions that delete or can't be undone. |
| `--background-color-destructive--hover` | The same, while the pointer is over it. |
| `--background-color-destructive--active` | The same, while it is pressed. |

### Status backgrounds

Soft tints for messages and highlights. They pair with the status text and border colors.

| Token | Use it for |
| :--- | :--- |
| `--background-color-progressive-subtle` | Selected items and information. |
| `--background-color-error-subtle` | Errors. |
| `--background-color-warning-subtle` | Warnings. |
| `--background-color-success-subtle` | Success messages. |
| `--background-color-content-added` | Added content, as in a diff. |
| `--background-color-content-removed` | Removed content, as in a diff. |

## Borders

| Token | Use it for |
| :--- | :--- |
| `--border-color-base` | Most borders. |
| `--border-color-subtle` | Borders that should be barely visible. |
| `--border-color-interactive` | Inputs, buttons and other controls. |
| `--border-color-interactive--hover` | The same, while the pointer is over it. |
| `--border-color-interactive--active` | The same, while it is pressed. |
| `--border-color-progressive` | Selected items. |
| `--border-color-progressive--focus` | The control that has keyboard focus. |
| `--border-color-error` | Errors. |
| `--border-color-warning` | Warnings. |
| `--border-color-success` | Success messages. |

## Color options

Use these when color tells things apart rather than showing a status, as in labels, charts and navigation boxes. Each color comes as a text, background and border token.

| Text | Background | Border |
| :--- | :--- | :--- |
| `--color-option-red` | `--background-color-option-red` | `--border-color-option-red` |
| `--color-option-orange` | `--background-color-option-orange` | `--border-color-option-orange` |
| `--color-option-yellow` | `--background-color-option-yellow` | `--border-color-option-yellow` |
| `--color-option-lime` | `--background-color-option-lime` | `--border-color-option-lime` |
| `--color-option-green` | `--background-color-option-green` | `--border-color-option-green` |
| `--color-option-blue` | `--background-color-option-blue` | `--border-color-option-blue` |
| `--color-option-purple` | `--background-color-option-purple` | `--border-color-option-purple` |
| `--color-option-pink` | `--background-color-option-pink` | `--border-color-option-pink` |
| `--color-option-maroon` | `--background-color-option-maroon` | `--border-color-option-maroon` |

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

* **Neutral** is for backgrounds and text. [Change it](/customization/theming#neutral-colors) to recolor the whole interface. The Black theme has its own set.
* **Primary** is the accent. Its hue is [the easiest thing to change](/customization/theming#primary-color) on your wiki.
* **Gray** is for borders.

| Neutral | Primary | Gray |
| :--- | :--- | :--- |
| `--color-neutral-0` | | |
| `--color-neutral-50` | `--color-primary-50` | `--color-gray-50` |
| `--color-neutral-100` | `--color-primary-100` | `--color-gray-100` |
| `--color-neutral-200` | `--color-primary-200` | `--color-gray-200` |
| `--color-neutral-300` | `--color-primary-300` | `--color-gray-300` |
| `--color-neutral-400` | `--color-primary-400` | `--color-gray-400` |
| `--color-neutral-500` | `--color-primary-500` | `--color-gray-500` |
| `--color-neutral-600` | `--color-primary-600` | `--color-gray-600` |
| `--color-neutral-700` | `--color-primary-700` | `--color-gray-700` |
| `--color-neutral-800` | `--color-primary-800` | `--color-gray-800` |
| `--color-neutral-900` | `--color-primary-900` | `--color-gray-900` |
| `--color-neutral-1000` | `--color-primary-1000` | `--color-gray-1000` |

### Status colors

| Red | Yellow | Green |
| :--- | :--- | :--- |
| `--color-red-50` | `--color-yellow-50` | `--color-green-50` |
| `--color-red-100` | `--color-yellow-100` | `--color-green-100` |
| `--color-red-200` | `--color-yellow-200` | `--color-green-200` |
| `--color-red-300` | `--color-yellow-300` | `--color-green-300` |
| `--color-red-400` | `--color-yellow-400` | `--color-green-400` |
| `--color-red-500` | `--color-yellow-500` | `--color-green-500` |
| `--color-red-600` | `--color-yellow-600` | `--color-green-600` |
| `--color-red-700` | `--color-yellow-700` | `--color-green-700` |
| `--color-red-800` | `--color-yellow-800` | `--color-green-800` |
| `--color-red-900` | `--color-yellow-900` | `--color-green-900` |
| `--color-red-950` | `--color-yellow-950` | `--color-green-950` |
| `--color-red-1000` | `--color-yellow-1000` | `--color-green-1000` |

### Other colors

Blue stays the same when your wiki changes its accent. For the accent, use primary.

| Orange | Lime | Blue |
| :--- | :--- | :--- |
| `--color-orange-50` | `--color-lime-50` | `--color-blue-50` |
| `--color-orange-100` | `--color-lime-100` | `--color-blue-100` |
| `--color-orange-200` | `--color-lime-200` | `--color-blue-200` |
| `--color-orange-300` | `--color-lime-300` | `--color-blue-300` |
| `--color-orange-400` | `--color-lime-400` | `--color-blue-400` |
| `--color-orange-500` | `--color-lime-500` | `--color-blue-500` |
| `--color-orange-600` | `--color-lime-600` | `--color-blue-600` |
| `--color-orange-700` | `--color-lime-700` | `--color-blue-700` |
| `--color-orange-800` | `--color-lime-800` | `--color-blue-800` |
| `--color-orange-900` | `--color-lime-900` | `--color-blue-900` |
| `--color-orange-1000` | `--color-lime-1000` | `--color-blue-1000` |

| Purple | Pink | Maroon |
| :--- | :--- | :--- |
| `--color-purple-50` | `--color-pink-50` | `--color-maroon-50` |
| `--color-purple-100` | `--color-pink-100` | `--color-maroon-100` |
| `--color-purple-200` | `--color-pink-200` | `--color-maroon-200` |
| `--color-purple-300` | `--color-pink-300` | `--color-maroon-300` |
| `--color-purple-400` | `--color-pink-400` | `--color-maroon-400` |
| `--color-purple-500` | `--color-pink-500` | `--color-maroon-500` |
| `--color-purple-600` | `--color-pink-600` | `--color-maroon-600` |
| `--color-purple-700` | `--color-pink-700` | `--color-maroon-700` |
| `--color-purple-800` | `--color-pink-800` | `--color-maroon-800` |
| `--color-purple-900` | `--color-pink-900` | `--color-maroon-900` |
| `--color-purple-1000` | `--color-pink-1000` | `--color-maroon-1000` |

## Codex tokens

Citizen also sets the rest of Codex's color tokens, so what you find in the [Codex documentation](https://doc.wikimedia.org/codex/main/design-tokens/color.html) works here too. The colors can differ, because Citizen has its own palette.
