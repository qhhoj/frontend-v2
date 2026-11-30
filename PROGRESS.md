# UI rework: shadcn-vue + transitions.dev

Branch `feat/shadcn-rework` (from `main`), pushed. Owner choices (2026-11-30): shadcn-vue (Vue port), start from main,
shadcn look with the QHHOJ accent as primary, straight through without sign-off stops. Decisions: end of `docs/decisions.md`.

## Plan

1. Foundation: shadcn-vue set-up (`src/components/shadcn/`), theme variables, colour-class rename, motion tokens, lint gates.
2. Kit: re-seat `src/components/ui/` parts on shadcn-vue primitives (call sites unchanged).
3. Pages: area by area (shell, problems, submissions, contests, account, admin).
4. Motion: transitions.dev recipes on overlays, tabs, toasts, skeletons, folds.
5. Docs: rewrite the web-style skill, design-language, decisions; remove PrimeVue and dead theme code.

## Done

- Skills installed: shadcn-vue, transitions-dev, transitions-polish (git-ignored; pinned in `skills-lock.json`).
- Phase 1 foundation (commit 3757dd99): 238 shadcn-vue files, theme aliases, 2,272 colour classes renamed, motion tokens.
- Button and card recipes from shadcn-vue; header, nav and footer restyled.
- Screenshot harness: `node .batch/shots/run.mjs [names] [--no-build]` -> `.batch/shots/out/` (13 pages, 2 widths, 2 themes).

## Running (agents, each in its own worktree; brief `.batch/shadcn/KIT-BRIEF.md`, reports `.batch/shadcn/report-*.md`)

- `kit/overlays`: Modal, Drawer, Popover, Menu, ComboBox, ConfirmDialog; PrimeVue removal.
- `kit/forms`: inputs, select, checkbox, radio, switch, FormField.
- `kit/display`: Chip, Notice, Tabs, DataTable, toasts, skeleton, pager, empty states.
- `kit/themes`: Glass themes retired, appearance settings reduced to mode + accent.

## Next

- Merge the four branches, run `npm install` (PrimeVue removed), full check, screenshots.
- Phase 3 page passes; phase 5 docs (web-style skill, design-language.md, kit README, CONTRIBUTING).
- Open: commit hook only allows a "Claude Opus 5.5" trailer; commits of this session carry no Claude trailer.
