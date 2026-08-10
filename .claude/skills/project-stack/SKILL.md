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

## Rule: record every divergence from the spec in the README

The spec is `TZ.md` in the repo root — a verbatim copy of the assignment. Treat it as read-only;
`PLAN.MD` tracks how the work is being done against it.

Wildberries' endpoints are undocumented, so reality regularly contradicts what the spec (or its
linked gist) implies. **Whenever the real API disagrees with the spec, write it into `README.md`
in the same change that discovers it** — not later, not only in a code comment. This applies to:

- **Response shape** — fields that are absent, renamed, nested differently, or typed differently
  than assumed.
- **Data structure** — CDN route maps, URL schemes, or `vol`/`part` arithmetic that don't behave
  as the gist or the spec suggests.
- **Format** — anything delivered in a different container or codec than the spec asks for
  (e.g. the spec wants mp4, the CDN serves HLS segments).
- **Anything the spec asks for that turns out to be impossible or disproportionately expensive** —
  the spec explicitly prefers a documented limitation over a missing submission.

Write it in the README section it belongs to: the media-approach section for "why we do it this
way", the production section for "what we'd finish properly", the limitations section for
"what we hit and could not solve". State what was assumed, what is actually true, and how it was
verified (fixture, test, manual DevTools check). Where a fixture proves it, lock the finding in
with a test so it cannot silently regress.

Never quietly adjust the code to match reality and move on — the divergence itself is a
deliverable of this assignment.
