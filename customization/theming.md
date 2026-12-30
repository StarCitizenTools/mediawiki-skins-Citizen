---
url: /customization/theming.md
description: Customizing the look and feel of Citizen
---

# Theming

Citizen's visual appearance is controlled by CSS custom properties. Override them in `MediaWiki:Citizen.css` to match your wiki's brand.

::: tip
To truly make the wiki your own, you would need CSS to style the skin and templates.
If you are getting started, check out the [How to use Dev Tools guide](https://river.me/blog/dev-tools) from River!
:::

## Colors

### Primary color

Citizen builds its palette in the **OKLCH** color model, which keeps colors perceptually consistent across light and dark themes. The primary color (called "progressive" in MediaWiki) is a standard blue by default, and two hues are all most wikis need to change:

| Property | Description | Default value |
| :--- | :--- | :--- |
| `--color-primary-oklch__h` | Hue of the accent — links, buttons and focus rings. The easiest way to rebrand. | `262.29` |
| `--color-neutral-oklch__h` | Hue of the tint on surfaces and text. Follows the primary hue unless you set it. | `var( --color-primary-oklch__h )` |

```css
:root {
    --color-primary-oklch__h: 150;
}
```

### Neutral colors

Backgrounds and text come from a ramp of 12 neutral colors, `--color-neutral-0` (lightest) to `--color-neutral-1000` (darkest). Citizen, Codex and most extensions share it, so this is the best place to recolor the whole interface, including hover and active states.

If a different tint is all you need, set `--color-neutral-oklch__h` from the table above. To change only the page background in light themes, which is white by default, set `--color-neutral-0`:

```css
:root {
    --color-neutral-0: #fffaf0;
}
```

For full control, override the whole ramp. The selector leaves out the Black theme, which has its own ramp. If you've [created a theme](#creating-a-theme) that only sets hues, add its class to the `:not()` as well, or it takes on these colors:

```css
:where( :root:not( .skin-theme-clientpref-black ) ) {
    --color-neutral-0: #fffaf0;
    --color-neutral-50: #fbf6ec;
    --color-neutral-100: #f3ede2;
    /* …through to --color-neutral-1000 */
}
```

Light and dark themes read the same ramp from opposite ends, so keep the steps in order from light to dark:

| Steps | Light theme | Dark theme |
| :--- | :--- | :--- |
| `0` | Page background | Not used |
| `50` – `300` | Backgrounds, from cards to active states | Text |
| `400` – `500` | Disabled and placeholder text | Secondary and placeholder text |
| `600` – `1000` | Text | Backgrounds, from active states to the page |

Check the contrast between text and backgrounds after you change the ramp. Borders don't come from it: they use a separate ramp, `--color-gray-50` to `--color-gray-1000`.

### Individual colors

You can also override a single color. This suits small adjustments, because it changes only the parts of the interface that use that exact property. The surface colors, for example, apply to Citizen's own interface and its built-in extension styles, but not to Codex components or anything else that uses Codex's background colors.

| Property | Description |
| :--- | :--- |
| `--color-surface-0` | Page background. |
| `--color-surface-1` | Cards, modals, and dropdowns. |
| `--color-surface-2` | Raised elements within cards. |
| `--color-surface-3` | Hover states and subtle highlights. |
| `--color-surface-4` | Active states and strong highlights. |
| `--color-base` | Default body text. |
| `--color-emphasized` | Titles and headings. |
| `--color-subtle` | Captions and metadata. |
| `--color-link` | Link text. |

## Typography

Citizen ships with [Roboto Flex](https://fonts.google.com/specimen/Roboto+Flex) as its default typeface. Citizen prefers a locally installed Roboto over its bundled copy. You can swap it out by overriding the font family variables:

| Property | Description | Default value |
| :--- | :--- | :--- |
| `--font-family-citizen-base` | Most text in the UI. | `'Roboto'` |
| `--font-family-citizen-serif` | Serif option in the editor and some extensions. | `'Roboto Serif'` |
| `--font-family-citizen-monospace` | Code blocks and editors. | `'Roboto Mono'` |

To use a font from [Google Fonts](https://fonts.google.com) (or any other source), import it and set the variable in `MediaWiki:Citizen.css`. Request the full weight range so all of Citizen's weight variations work correctly:

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap');

:root {
    --font-family-citizen-base: 'Inter';
}
```

::: tip
Set just the font name. Citizen adds `system-ui`, `sans-serif`, and language-specific fallbacks downstream — putting them here yourself can short-circuit the chain for users on the CJK or Arabic modules.
:::

::: tip
Any font works, but [variable fonts](https://fonts.google.com/variablefonts) are recommended — Citizen uses multiple font weights, and a variable font serves them all from a single file.
:::

### Avoiding font flicker

Web fonts load asynchronously — until yours arrives, the browser shows a system fallback. If the two fonts have different metrics, text visibly resizes or shifts when the swap happens.

Citizen ships a metric-matched fallback for Roboto Flex that hides this. If you've swapped Roboto for another font, you can do the same:

1. Generate override descriptors with a tool like [font-style-matcher](https://meowni.ca/font-style-matcher/) or [screenspan.net/fallback](https://screenspan.net/fallback).
2. Add the resulting `@font-face` to your CSS under a distinct family name like `'Inter-fallback'`.
3. Reference it right after your font in the variable:

```css
:root {
    --font-family-citizen-base: 'Inter', 'Inter-fallback';
}
```

## Layout

The page width options are user preferences — users pick from Standard, Wide, or Full in the preferences panel. You can override the widths for each option:

| Option | Selector | Default value |
| :--- | :--- | :--- |
| Standard | `:root.citizen-feature-custom-width-clientpref-standard` | `1080px` |
| Wide | `:root.citizen-feature-custom-width-clientpref-wide` | `1600px` |
| Full | `:root.citizen-feature-custom-width-clientpref-full` | `100vw` |

## Themes

A theme is a named set of overrides for the CSS custom properties documented throughout this page. Readers pick one in the preferences panel, which offers Light, Dark, Black and Automatic, plus any theme your wiki adds. Use these selectors in `MediaWiki:Citizen.css` to apply theme-specific styles:

| Theme | Selector |
| :--- | :--- |
| Light | `.skin-theme-clientpref-day` |
| Dark | `.skin-theme-clientpref-night` |
| Black | `.skin-theme-clientpref-black` |
| Automatic | `.skin-theme-clientpref-os` |
| Wiki-defined | `.skin-theme-clientpref-<value>` |

### Inverting images in dark mode

Some images, especially black text or icons on a transparent background, become invisible in dark mode. Citizen exposes a `--filter-invert` CSS variable that inverts colors only when a dark theme is active. Apply it to the element containing the image:

```css
filter: var( --filter-invert );
```

### Creating a theme

Citizen's own Black theme is defined as a small set of overrides, so a theme you add on your wiki appears in the preferences panel right next to the built-in ones. Creating one takes two steps.

#### Register the theme in the picker

Add your theme to the `skin-theme` options in `MediaWiki:Citizen-preferences.json` — see the [configuration schema](../features/preferences.md#configuration-schema) for the full shape. The `options` array replaces the built-in list, so include the built-in themes you want to keep:

```json
{
  "preferences": {
    "skin-theme": {
      "options": [
        { "value": "os", "labelMsg": "citizen-theme-os-label" },
        { "value": "day", "labelMsg": "citizen-theme-day-label" },
        { "value": "night", "labelMsg": "citizen-theme-night-label" },
        { "value": "black", "labelMsg": "citizen-theme-black-label" },
        { "value": "ocean", "label": "Ocean" }
      ]
    }
  }
}
```

Use `label` for a plain-text name, or `labelMsg` with an interface message (e.g. `MediaWiki:Ocean-theme-label`). Theme values may contain letters and numbers only.

#### Define the theme in CSS

Add a block to `MediaWiki:Citizen.css` keyed to your theme's value, starting with a `color-scheme` declaration — the comments walk through the rest:

```css
.skin-theme-clientpref-ocean {
    color-scheme: dark;

    /* Dark baseline for effects light-dark() can't express — copy as-is */
    --opacity-glass: 0.8;
    --shadow-opacity: 0.44;
    --filter-invert: invert( 1 ) hue-rotate( 180deg );
    --mix-blend-mode-blend: screen;

    /* Your palette — override only what differs from the default dark theme */
    --color-primary-oklch__h: 220;
    --color-neutral-oklch__h: 220;
}
```

Use the bare `.skin-theme-clientpref-<value>` class (no `:root` prefix) — that is what lets the preferences panel paint a true-color preview of your theme.

Every property you don't override falls through to the default palette's [`light-dark()` pairs](../guide/migrating-to-citizen-4.md#light-and-dark-are-one-declaration-now) — color values that carry a light and a dark side and resolve per `color-scheme`. A dark theme starts from the built-in dark palette, a light theme (`color-scheme: light`) from the light palette, and you sculpt from there. The [hue channels](#primary-color) are the most useful knobs — `--color-primary-oklch__h` alone rebrands the accent, and `--color-neutral-oklch__h` tints the surfaces to match. For colors a hue can't reach, override the [neutral ramp](#neutral-colors), which is how the built-in Black theme works.

::: tip
Make your theme the default for new visitors by adding `"default": "ocean"` to the `skin-theme` block you set up above — alongside `options`, not instead of it, so the theme stays registered in the picker.
:::

## Performance considerations

When you're customizing Citizen, two areas reward extra attention:

* **Expensive styles and scripts.** Citizen lets users opt into a lighter experience that strips animations and visual effects. If your customizations include anything weighty — frosted glass, transitions, heavy background images, decorative SVGs, or scripts doing expensive work — adapt them so users on performance mode get a lighter version. See [Performance mode → Custom styles](../features/performance-mode.md#custom-styles) and [→ Custom scripts](../features/performance-mode.md#custom-scripts) for the patterns.
* **Font flicker.** Custom web fonts swap in after the page renders, which can shift layout if their metrics don't match the system fallback. See [Avoiding font flicker](#avoiding-font-flicker) above for how to ship a metric-matched fallback.
