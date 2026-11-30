# UI rework: shadcn-vue + transitions.dev

Branch `feat/shadcn-rework` (from `main`), pushed; no PR opened. Owner choices (2026-11-30): shadcn-vue (Vue port), start
from main, shadcn look with the QHHOJ accent as primary, straight through. Decisions: end of `docs/decisions.md`.

## Done

- Foundation: 230+ shadcn-vue files in `src/components/shadcn/`, theme aliases (`src/theme/shadcn.css`), 2,272 colour classes
  renamed to the shadcn vocabulary (old names are a lint error), motion tokens (`src/theme/motion.css`), Inter.
- Kit (`src/components/ui/`) rebuilt on shadcn-vue with the same API: buttons, cards, forms, overlays, tables, tabs,
  chips, notices, toasts, pager, empty states. PrimeVue removed. Glass themes retired (light + dark + accent presets remain).
- Motion recipes in `src/theme/transitions/`: modal, menu-dropdown, tabs-sliding, accordion, toast, skeleton-reveal,
  icon-swap, learn-more-hover, checkbox-check, toggle.
- Header, nav and footer restyled. `cn` configured for the project scales. Tailwind scans `src/` only.
- Checks green in the working tree: typecheck, 202 tests, ESLint, Prettier, lint rules, build.
- Screenshot harness: `node .batch/shots/run.mjs [names] [--no-build]` -> `.batch/shots/out/` (13 pages, 2 widths, 2 themes).

## Running (2026-11-30)

- Page pass round 1, three agents in worktrees (brief `.batch/shadcn/PAGE-BRIEF.md`): branches `pages/shell-auth-account`,
  `pages/problems-submissions`, `pages/contests`. Each fixes leftover old-look markup in its area with before/after screenshots.

## Next

- Merge round 1; round 2: `pages/community` (profile, users, organizations, blog, tickets), `pages/admin-a`, `pages/admin-b`.
- Final: full check in a clean clone, all-routes screenshots (`node .batch/shots/run.mjs --sheets`), report to the owner.

## Verified so far

- Clean clone: `npm ci`, `npm run check`, `vite build` pass; same CSS as the working tree.
- Browser QA: every overlay, form flow and motion recipe opened in Chromium (motion on, reduced motion, low-power); four kit
  defects found and fixed; no Vue or Reka warnings in the dev console.
- All 113 routes (119 page states) render with fake data and no page errors; contact sheets in `.batch/shots/out/sheets/`.

## Blockers and trade-offs for the owner

- Deploy blocker: the pre-paint script in `index.html` changed, so backend-v2 `deploy/nginx/qhhoj.conf` (and the host) needs its new
  CSP hash (`node scripts/deploy/check-csp-hash.mjs dist/index.html ../backend-v2/deploy/nginx/qhhoj.conf` prints it). CI on a PR fails until then.
- Taken with the shadcn look: input and outline-button borders are below 3:1; inputs are 14 px on desktop (16 on touch);
  Glass themes removed; Inter replaces Verdana and Space Grotesk.
- Commits carry no Claude trailer: the commit hook only allows a "Claude Opus 5.5" line and this session is not that model.
- Unknown: what was disliked about the rework reverted in #512.
