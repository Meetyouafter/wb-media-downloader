---
name: project-stack
description: Tech stack and key commands for wb-media-downloader. Use when working in this repo to know build/test/lint tooling.
---

# wb-media-downloader — stack

- **Runtime/UI**: React 19 + MUI (Emotion)
- **Data fetching**: TanStack Query
- **Build**: Vite
- **Lang**: TypeScript (strict, `tsc -b`)
- **Tests**: Jest + ts-jest, jsdom env, Testing Library (`@testing-library/react`, `jest-dom`, `user-event`)
- **Lint**: ESLint (flat config) + typescript-eslint, oxlint; Stylelint for CSS

## Commands
- `npm run dev` — dev server
- `npm run build` — typecheck + build
- `npm run test` / `test:watch` — Jest
- `npm run lint` — ESLint + Stylelint, both with `--fix`
- `npm run typecheck` — `tsc -b`

## Architecture: Feature-Sliced Design (FSD)

`src/` is layered top → bottom: `app` → `pages` → `widgets` → `features` → `entities` → `shared`.
A layer may only import from its own layer or layers below it (never sideways or up). Import
between layers via the path aliases (`@app/*`, `@pages/*`, `@widgets/*`, `@features/*`,
`@entities/*`, `@shared/*`), not relative `../../` paths.

This is enforced by `eslint-plugin-boundaries` in `eslint.config.js` — always follow the layer
rule when writing or moving code, even if the linter doesn't flag it yet.
