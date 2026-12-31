# AGENTS.md

This is the VitePress documentation site for the Citizen MediaWiki skin. Content lives in `src/`.

## Verification

| Files changed | Command |
| --- | --- |
| `*.md` | `npm run lint:md` |
| `*.ts`, `*.js`, `*.vue` | `npm run lint:js` |
| `*.ts`, `*.js`, `*.vue` formatting | `npm run format:check` (or `npm run format` to fix) |

`npm run lint` runs all of the above (lint:js, lint:md, and format:check). Auto-fix: `npm run lint:fix`.

## Writing style

- Use sentence case, not title case.
- Keep text easy to understand, friendly and casual.

## Conventions

- Prefer VitePress built-in styles and components.
- Use LESS instead of CSS.
- Use VitePress CSS variables when applicable.
- VitePress config files under `.vitepress/` use TypeScript.
- The homepage demo is a recording of the skin (`scripts/demo/`), made by hand rather than on every deploy. `npm run docs:demo` records one locally. After changing what it shows, or what the homepage reaches for inside it (`scripts/demo/parts.js`), run the Docs deploy workflow with `record-demo` once the change is on `main`.
- To suppress an oxlint warning on a single line, use `// oxlint-disable-next-line rule-name`. Old `// eslint-disable-*` comments are inert under oxlint and should be removed when encountered.
