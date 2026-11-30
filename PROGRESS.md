# UI rework: shadcn-vue + transitions.dev

Branch `feat/shadcn-rework` (from `main`), pushed at `57e1ed59` plus this note; no PR opened. Owner choices (2026-11-30):
shadcn-vue (the Vue port; shadcn/ui is React-only), start from main, shadcn look with the QHHOJ accent as primary,
straight through. Decisions: the 2026-11-30 entries at the end of `docs/decisions.md`.

## State: done and verified

- Foundation: shadcn-vue components in `src/components/shadcn/` (generated, not edited), theme aliases in
  `src/theme/shadcn.css`, colour classes renamed to the shadcn vocabulary (old names are a lint error), Inter, shadcn radius
  and control sizes, dark mode on `html[data-theme]`.
- Kit (`src/components/ui/`) rebuilt on shadcn-vue with the same API, so call sites did not change. PrimeVue removed.
  Glass themes retired: light, dark and the eight accent presets remain.
- Motion from transitions.dev: tokens in `src/theme/motion.css`; recipes in `src/theme/transitions/` (modal, menu-dropdown,
  tabs-sliding, accordion, toast, skeleton-reveal, icon-swap, learn-more-hover, checkbox-check, toggle).
- Page pass over all six areas (shell/auth/account, problems/submissions, contests, community, admin A, admin B):
  leftover pills, 44 px desktop controls, bold display headings, heavy tints and hand-built chips moved to the new look.
- Docs: web-style skill, kit README, CLAUDE.md, CONTRIBUTING, README describe the new system.

## How it was checked

- Fresh clone of the branch: `npm ci`, `npm run check` (API check, ESLint, Prettier, lint rules, typecheck, 202 tests) and
  `vite build` all pass.
- Browser QA in Chromium: every overlay, form flow and motion recipe, with motion on, reduced motion and low-power mode.
- Screenshots of all 113 routes (119 page states) at 1440 light, 390 light and 1440 dark with fake API data: no page errors.
  Harness: `node .batch/shots/run.mjs [names|--group=<g>] [--no-build] [--sheets]` -> `.batch/shots/out/` (sheets in `out/sheets/`).
  Not checked: a real backend, real data volumes, Safari and Firefox, a screen reader.

## For the owner before merging

- Deploy blocker: the pre-paint script in `index.html` changed. backend-v2 `deploy/nginx/qhhoj.conf` (and the host) needs the
  CSP hash `sha256-nYt7zRAMfmtciA6YX058kWazzsFPfr6F7TeAjHQVjpA=` in the SPA `script-src`; the PR's CSP check fails until then
  (`node scripts/deploy/check-csp-hash.mjs dist/index.html ../backend-v2/deploy/nginx/qhhoj.conf`). The hash changes again if
  that script is edited.
- Trade-offs taken with the shadcn look (each reversible in one place): input and outline-button borders are below 3:1
  (`--qh-line-control` in the two theme files); inputs are 14 px on desktop, 16 on touch; Glass themes removed (stored
  Glass choices fall back to light/dark); Inter replaces Verdana and Space Grotesk.
- Commits carry no Claude trailer: the commit hook only allows a "Claude Opus 5.5" line and this session was another model.
- One admin test id changed: the statement language switcher is now a `SegmentedControl` (`statement-slot-<lang>` on its
  options; the old `data-slot`/`data-unsaved` attributes are gone). Agent-test scripts that click it need a look.

## Known small leftovers (not blocking)

- Old admin files still use `buttonClass()`/`INPUT` class strings and raw elements (they wear the new look; the existing
  raw-element ratchet tracks their move to kit parts).
- App code imports icons from `lucide-vue-next` (deprecated name); the shadcn folder uses `@lucide/vue`. One codemod later.
- `SearchInput` has no clear animation and underline tabs do not slide (recipes 13 and 16 not applied there).
- Phone: the organization quota ledger table is cramped at 390 px. One `[intlify] Not found parent scope` dev warning on /contests.
- `docs/design-language.md` and `design-system/qhhoj/MASTER.md` carry a "superseded" note, not a rewrite.

## Next (if wanted)

- Open the PR to `main` or `staging` (owner decides which), after the backend CSP hash.
- Owner review of the look on staging; say what was disliked in the rework reverted in #512 so it is not repeated.
