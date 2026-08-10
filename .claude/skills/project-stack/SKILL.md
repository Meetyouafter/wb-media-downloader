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

## Rule: simplest readable code that does the job

Default to the plainest thing that works. A reviewer should understand any file top to bottom on
one pass, without holding a type-level puzzle in their head.

- Write for the requirements that exist. No "we might need it later" parameters, options objects,
  generics, or abstraction layers — add them when a second caller actually shows up.
- Don't export what nothing outside the slice consumes. An unused public export is API surface
  someone has to maintain and can bypass the intended path with.
- Prefer a plain function to a class, a plain object to a factory, a literal to a lookup table
  with one entry, and an early `return`/`throw` to nesting.
- Don't memoize by reflex. `useMemo`/`useCallback` need a real reason — an expensive computation
  or an identity that something downstream depends on. Say the reason in a comment when it's
  not obvious.
- Comments explain *why*, never *what*. If a comment has to explain what the code does, simplify
  the code instead.

Clever, compact code that takes two passes to read is worse than obvious code that takes ten more
lines. Brevity is not the goal — reading speed is.

## Rule: DRY and SOLID, applied with judgement

Follow them where they reduce real coupling, not as a checklist.

**DRY** is about a single source of truth for *knowledge*, not about deleting similar-looking
lines. Domain facts — URL schemes, `vol`/`part` arithmetic, query parameter sets, error copy,
which CDN route map serves which media — must live in exactly one place. But two functions that
merely resemble each other are not duplication: forcing them into one function with a flag or a
mode parameter is a coupling bug waiting to happen. Duplicate the shape, share the knowledge.

**SOLID**, as it applies here:

- **SRP** — a module has one reason to change. Fetching, normalizing, building URLs, and
  rendering are four responsibilities, so four modules. Watch for creep: a hook that both owns
  state and formats display copy is doing two jobs.
- **OCP** — extend by adding a new module/case, not by threading `if` branches through existing
  ones.
- **LSP** — a narrowed type must be usable everywhere the wider one is. Don't lie in types
  (`as unknown as T` outside test fixtures, non-null assertions on values that really can be
  null).
- **ISP** — consumers get exactly the surface they need. Prefer several small focused exports
  over one wide "manager" object, and don't export internals just because tests touch them.
- **DIP** — upper layers depend on the domain model, never on the shape of a third-party
  response. The FSD layering already enforces the direction; keep raw DTOs from leaking upward
  past their entity.

Where a rule and readability conflict, readability wins — and the reason goes in a comment.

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
