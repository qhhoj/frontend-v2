# Current: polish, then a page-by-page redesign

## Polish (branch `feat/shadcn-polish`, from staging) — merged, checked

Owner asked 2026-11-30: more colour cues, a broken accent chooser, more kinds of motion.

- Accent chooser: every swatch showed the page's accent. Fixed in `src/theme/shadcn.css` (aliases re-declared on `[data-accent]`).
- Colour cues on the main pages (agent branch `polish/colour-cues`); the colour vocabulary is in the web-style skill (Colour cues).
- Kit motion (agent branch `polish/kit-motion`): page enter, tooltips, text swap, error shake, input clear, underline slide,
  drawer stagger, AnimatedNumber, SuccessCheck, ShimmerText, `t-stagger`, Card `interactive`, like pop, skeleton pulse.
- `npm run check` and `vite build` pass on the merge (214 tests). Owner choice: ship the polish to staging first, in its own PR.

## Status 2026-11-30 (night)

- Polish: PR #560 merged to staging and deployed.
- Redesign: all 15 groups + clean-up merged in `feat/page-redesign`, staging merged in (conflicts resolved; #557's
  openWhileSet kept). PR #561 → staging open; waiting for the owner's go to merge. Sheets (1440/390 light) in
  `.batch/shots/out/sheets/`.
- Owner rules today: no coloured side bars (lint: `scripts/side-bars.mjs`); new judge is a drawer; heavy checks run in
  GitHub Actions (`gh workflow run ci.yml --ref <branch>`), not locally.
- Not checked: dark mode after the redesign, real backend, fixture-less states (upcoming/ended/virtual contests,
  leaderboard viewer row, unread notifications, contest-tag colours).
- Lesson: merging staging after a squash-merged polish PR revived edits the redesign had undone (verdict edge maps,
  leaderboard bar). After such a merge, diff the merge against the pre-merge head for files of the squashed PR.

## Next: redesign each page (owner choice 2026-11-30)

- Scope: layout and hierarchy inside the current shadcn look and accent (no new visual direction). Use the new colour cues and
  motion parts on every page.
- Avoid what the owner disliked in the Workbench redesign (#512): too dense or busy, hard to navigate, a dated look.
- Plan: one design spec first (page archetypes, every route mapped to one), a pilot page per archetype, screenshots, then
  page-group agents with before/after sheets. Branch from the polish branch once it is on staging.

# Earlier: UI rework (shadcn-vue + transitions.dev), merged to staging in #555

Branch `feat/shadcn-rework` (from `main`), pushed; verified at `ddafd694`; no PR opened. Owner choices (2026-11-30):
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

- Fresh clone of the branch at `ddafd694`: `npm ci`, `npm run check` (API check, ESLint, Prettier, lint rules, typecheck,
  202 tests) and `vite build` pass. `npx skills experimental_install -a claude-code -y` restores the three skills there.
- Browser QA in Chromium, twice (after the kit, and again on the final code): Modal, ConfirmDialog, Drawer, Menu (keyboard
  navigation included), Popover, ComboBox, toasts, tabs (overflow resized 1440 to 360 and back on 8 strips), form controls,
  sign-in with a refused login, the submit form, and the controls the page pass swapped to kit parts. Motion on, reduced
  motion and low-power. Dev console: only the fake API's 401/404.
- Screenshots of all 113 routes (119 page states) at 1440 light, 390 light and 1440 dark with fake API data: no page errors.
  Reviewed as contact sheets (thumbnail size) plus about 40 pages at full size; not a page-by-page before/after comparison.
  Harness: `node .batch/shots/run.mjs [names|--group=<g>] [--no-build] [--sheets]` -> `.batch/shots/out/`, sheets in
  `.batch/shots/out/sheets/`.
- NOT checked: a real backend and real data volumes; Safari (WebKit will not launch on this machine) and Firefox; touch
  devices; a screen reader. Safari matters: an old note said a bundled web font once dropped glyphs there, and Inter is bundled.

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
- `docs/design-language.md` and `design-system/qhhoj/MASTER.md` carry a "superseded" note, not a rewrite.

- Ten merged agent branches remain on origin (`kit/display|forms|overlays|themes`, `pages/admin-a|admin-b|community|contests|problems-submissions|shell-auth-account`): delete when the owner agrees.

## Next (if wanted)

- Open the PR to `main` or `staging` (owner decides which), after the backend CSP hash.
- Owner review of the look on staging; say what was disliked in the rework reverted in #512 so it is not repeated.
