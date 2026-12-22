# Progress

## Now (2026-12-22)

- `staging` holds the shadcn-vue redesign (#555, #560, #561) and runs on staging.qhhoj.com.
- `main` still has the old interface. It is 6 commits ahead of `staging` and 44 behind, and a plain merge conflicts in
  262 files. `staging` is the version to keep.

## Before `staging` becomes `main`

1. Look at the redesign in dark mode, in Safari and Firefox, on a real phone, and with a screen reader.
2. Look at the states that the test data lacks: upcoming, ended and virtual contests, unread notifications, contest tags.

## Later

- Move the old staff pages from raw elements and `Admin*` wrappers to the kit. `scripts/raw-element-baseline/` counts them.
- Delete the ten merged branches `kit/*` and `pages/*`.
