# UI rework: shadcn-vue + transitions.dev

Branch `feat/shadcn-rework` (from `main`). Owner choices (2026-11-30): shadcn-vue (Vue port), start from main,
shadcn look with the QHHOJ accent as primary, straight through without sign-off stops.

## Plan

1. Foundation: shadcn-vue set-up (`src/components/shadcn/`), theme variables, colour-class rename, motion tokens, lint gates.
2. Kit: re-seat `src/components/ui/` parts on shadcn-vue primitives (call sites unchanged).
3. Pages: area by area (shell, problems, submissions, contests, account, admin).
4. Motion: transitions.dev recipes on overlays, tabs, toasts, skeletons, folds.
5. Docs: rewrite the web-style skill, design-language, decisions; remove PrimeVue and dead theme code.

## Done

- Skills installed: shadcn-vue, transitions-dev, transitions-polish (`.claude/skills/`, `skills-lock.json`).

## Running

- Phase 1 foundation.

## Next

- Phase 2 kit.
