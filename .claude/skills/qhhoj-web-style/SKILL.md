---
name: qhhoj-web-style
description: Use for any QHHOJ frontend UI work — building or changing Vue components, pages, styles, Tailwind classes, layouts, mock-ups or screenshots, public or admin. Describes the site's UI system: shadcn-vue with the shadcn look, the kit, tokens, motion, layout, phone rules, copy, and the mock-up process.
---

# QHHOJ web style

Follow this for every change that affects what the site looks like. Decisions: the 2026-11-30 entries of `docs/decisions.md`. `docs/design-language.md` and `design-system/qhhoj/MASTER.md` predate the rework: only their layout, copy and mascot sections still apply. Page overrides: `design-system/qhhoj/pages/*.md`. Mascot: `design-system/qhhoj/mascot.md`.

## 1. System

- The UI is shadcn-vue (the Vue port of shadcn/ui, on Reka UI) with the shadcn look: neutral greys, Inter, light and dark. The QHHOJ accent is `primary`. Motion follows transitions.dev.
- Generated components live in `src/components/shadcn/`, kept as the CLI wrote them. Never edit or restyle them (one exception: a hard-coded English string may become a prop or slot, with a one-line comment). Lint, ESLint and Prettier skip the folder.
- The kit in `src/components/ui/` wraps them. New code imports the kit; if a job has no part, add one to the kit instead of styling a generated component in a page.
- Components never know the theme: use semantic classes (`bg-card`, `text-muted-foreground`, `border-border`); the theme files decide the values. No manual `dark:` colour overrides.
- Bit, the pixel mascot, keeps its sprite colours in every theme.
- Tailwind only generates classes written literally in source: never build class names with string replacement or template strings. Choose between whole class names with a `Record` or `cn()`. Tailwind reads `src/` and `index.html` only.

## 2. Tokens

**Colour.** Classes use shadcn's names: `background`, `foreground`, `card`, `popover`, `primary` (+ `-foreground`), `secondary`, `muted`, `muted-foreground`, `accent`, `destructive`, `border`, `input`, `ring`. QHHOJ extras: `primary-text` (brand-coloured text, 4.5:1), `primary-soft` + `primary-soft-foreground` (active or selected tint), `border-strong` (menus, popovers), `positive`/`positive-bg`, `destructive-bg`, `warning`/`warning-bg`, `info`/`info-bg`, `tag-1..8`, `verdict-*` (verdicts only), `tier-*`. `accent` and `muted` now mean shadcn's hover fill and grey fill (not the brand colour or muted text): brand is `primary`, muted text is `text-muted-foreground`. The old names (`text-content`, `bg-surface`, `border-line`, `bg-accent-soft`, `ring-focus`, `text-negative` ...) are a lint error (`scripts/retired-utilities.mjs`). No colour literals outside `src/theme/themes/`.

**Colour cues.** A page shows state with colour, not only words. One meaning, one tone:
- live, running, online, solved, accepted, a gain → `positive` (green);
- upcoming, scheduled, informational, pinned → `info` (blue);
- partial, attempted, pending, needs attention, near a limit → `warning` (amber);
- failed, wrong, banned, over a limit, a loss → `destructive` (red);
- ended, archived, off, none → muted, no tint;
- yours, current, selected → brand (`bg-primary-soft text-primary-soft-foreground`, or a `primary` edge);
- a kind with no order (problem type, tag, contest format, organisation) → one stable tag tone per name, `tagToneOf(name)` in `src/lib/tag-tone.ts` (it hashes the canonical name, never the translated label).
Rows take a cue as a light tint (`ROW_CUE_CLASSES` in `src/lib/row-cue.ts`) plus a chip, dot or word that names the state; a card names its state with a chip. **Never a coloured side bar** (`border-l-*`/`border-s-*` edge on a row, card or header): the owner rejected it (2026-11-30). A countdown turns amber under 15 min and red under 5 (`countdownUrgency`, `ToneCountdown`). Keep the cue small: a tint, a chip, a dot or a figure, never a whole page washed in colour.

**Where values live.** Colours: `src/theme/themes/*.css` (`--qh-*`), aliased to shadcn's variables in `src/theme/shadcn.css`. Sizes: `src/theme/tokens.css`. Class names: `@theme` in `src/theme/styles.css`.

**Radius** (shadcn `--radius` 10 px): `rounded-control` 8 (buttons, inputs) · `rounded-cell` 8 (code, small cells) · `rounded-row` 10 (inset tiles, notices, menus) · `rounded-card` 14 (cards, dialogs) · `rounded-pill` (chips, tabs, segmented) · `rounded-skeleton` 8. Stock `rounded-md|lg|xl` belong to generated components only; lint rejects them in app code.

**Control height**, three steps: `md` 36 px `--qh-control` · `sm` 32 px `--qh-control-sm` (inside a table or list row) · `lg` 40 px `--qh-control-lg`. All three are 44 px on touch (coarse pointer or viewport up to 640 px). `.qh-admin` (on `<html>` while the admin shell is mounted) makes the default control 32 px. Use as `min-h-(--qh-control)`. Page-level controls pass no `size`; `size="sm"` appears only inside a row.

**Type scale** (font size only; add a `leading-*` where the step needs one):

| Class                        | px  | Use                                                                 |
| ---------------------------- | --- | ------------------------------------------------------------------- |
| `text-tiny`                  | 11  | counts, badges                                                      |
| `text-caption`               | 12  | chips, small labels                                                 |
| `text-meta`                  | 13  | table headers, hints, meta lines, errors                            |
| `text-sm` / `text-base`      | 14 / 16 | UI, controls, table cells / prose; inputs are 16 on touch       |
| `text-title`                 | 17  | headings between base and subtitle (`Card title` is 16 semibold)    |
| `text-subtitle`              | 18  | lead lines, dialog titles                                           |
| `text-section`               | 20  | section titles (`section-title` utility)                            |
| `text-display` / `text-page` | 24  | display headings, big numbers / the one h1 (`page-title` utility)   |
| `text-stat`                  | 26  | stat values: `font-mono tabular-nums`                               |
| `text-hero` / `text-score`   | 40 / 56 | countdowns / the submission score, home rating figure           |

Stock `text-xs` and `text-lg` ... `text-9xl` are lint errors.

**Shadows** are Tailwind's own (`shadow-xs` on controls and cards) plus `shadow-float`. The `glass` utility is the page card (card colour, hairline, `shadow-xs`); its name is left from the retired Glass look.

**Dark mode.** `dark:` is `html[data-theme$='dark']`, not shadcn's `.dark` class (the pre-paint script, stores and backend drive that attribute). `touch:` and `no-touch:` are custom variants (coarse pointer or width up to 640 px, and its opposite).

**Fonts.** Inter Variable (`font-sans`, `font-display`, `font-heading`) and JetBrains Mono 400/600 (`font-mono`), self-hosted through `@fontsource` and imported in `styles.css`. Never import Google Fonts.

**Themes.** Light and dark only: `clay-light` and `clay-dark` (the ids stay because accounts store them; `registry.ts`). Glass is retired. Eight accent presets (`ACCENTS` in `src/theme/appearance.ts`) are rules in each theme file and change `primary`. Add a theme or accent: CONTRIBUTING.md.

**Other tokens.**

- Chips: `sm` 22 / `md` 28 px; an interactive chip gets its 44 px hit area from `::after`.
- Dialog widths: `Modal` `sm` 480 · `md` 640 · `lg` 760 (`lg` full screen under 640 px); without `size` 448. No other widths.
- Spacing: page blocks 24 (`gap-6`) · card padding 16/20/24 (`Card padding`) · form fields 20 (`gap-5`) · label to input 6 · button groups 8 (`gap-2`).
- Z: `z-sticky` 10 · `z-savebar` 20 · `z-header` 30 · `z-bit` 40 · `z-overlay` 50 · `z-toast` 1200. Never `z-50` or `z-[…]`.
- Control border: inputs, selects, textareas and secondary buttons take `border-input`; `border-border` is the hairline of cards and dividers (lint refuses it on a form control). `--input` is shadcn's light hairline, below 3:1 on its ground, an owner choice (decisions 2026-11-30).
- Icons (Lucide): 14 dense admin chrome and small chips · 16 default · 20 hero and empty states, stroke 2 (pass no `:stroke-width`). `IconButton` and `Chip` size an icon with no `size-*` class themselves. Glyphs (✓ ✗ ⋯ ↵) are icons.
- Language marks: the one exception to Lucide-only. A programming language is shown as `LanguageLabel` (icon + name) or `LanguageIcon` (`src/components/language/`): a monochrome logo in the text colour, 16 px inline or a 32 px tile; versions share their language's icon; a language without a logo gets a Lucide icon or a short glyph in the same box. Never print `language.name` bare (native options and sentences excepted), never use a brand mark for anything but a language, never as a control. New logos and their licences: `src/assets/languages/LICENSES.md`.
- Placeholder: `text-muted-foreground`, never the content colour at 50 %.
- Admin density: `--qa-row`, `--qa-control`, `--qa-chip`, `--qa-gap` are global (`src/theme/tokens.css`); `--qa-gutter` and `--qa-sidebar` are admin-shell only (`src/features/admin/ui/admin-density.css`).

**Motion.**

- Tokens are in `src/theme/motion.css` (the transitions.dev scale: `--duration-*`, `--ease-*`, `--distance-*`, `--scale-*`, `--blur-*`). Pick one by what the motion does, not its number: each token's usage is in its comment (for example `--duration-quick` closes and swaps, `--duration-fast` opens, `--duration-slow` opens a panel).
- Recipes the app uses sit one per file in `src/theme/transitions/` and are imported in `styles.css`. The kit applies them; a page does not hand-write motion. Installed, and the part that uses each: accordion 21 (`Disclosure`), checkbox-check 25 (`Checkbox`), icon-swap 09 (`CopyButton`), learn-more-hover 24 (`SeeAllLink`), menu-dropdown 05 (`Menu`, `Popover`, `RowMenu`), modal 06 (`Modal`, `ConfirmDialog`), skeleton-reveal 14 (`QueryState`, `SkeletonBlock` pulse), tabs-sliding 16 (`Tabs`, `SegmentedControl`, the underline bar), toast 22 (`ToastHost`), toggle 27 (`Switch`), page-enter 08 (`App.vue`, entering half), tooltip 17 (`IconButton`, `Tooltip`), notification-badge 03 (`NotificationBell`), text-swap 04 (`TextSwap`: `AppButton`, `SaveBar`, `CopyButton`), error-shake 12 (`FormField`, `Notice`), input-clear 13 (`SearchInput`, reduced form), success-check 10 (`SuccessCheck`, `SaveBar`), shimmer-text 15 (`ShimmerText`), texts-reveal 18 (`t-stagger`: `PageHeader`, `EmptyState`, `StatePanel`, `Drawer`), like-button 23 (`VoteControl`), number-pop 02 / number-subtle 36 / spinning-counter 26 (`AnimatedNumber`).
- A page author's own motion, all kit parts: a number that changes is `<AnimatedNumber :value="n" variant="subtle|pop|spin" />` (subtle for countdowns and live counts, pop for a score or rank, spin for a rating change; pass `:formatter` for units and scores); a moment that went well shows `<SuccessCheck size="sm|md|lg" />` (with `v-if`, or a new `key` to replay); an in-progress label is `<ShimmerText text="Đang chấm…" />`; text that changes in place is `<TextSwap :text="…" />`; a block that should enter in order is `class="t-stagger"` on its container (its direct children rise one after another; use `staggerOnMount()` when the block mounts with the page); a hint on a non-icon trigger is `<Tooltip label="…"><AppButton>…</AppButton></Tooltip>`; a whole card that opens something is `<Card interactive>` (or `as="a"`). Never write a new keyframe or transition in a page.
- Colour, border and opacity changes: `transition-colors` (it reads `--qh-duration-fast`). Bare `transition`, `transition-all` and `transition-transform` are lint errors; real motion is allowlisted with a reason in `scripts/transition-utilities.mjs`.
- Add a recipe: read its file in the `transitions-dev` skill. Copy its CSS to `src/theme/transitions/<name>.css`, replacing literal durations and easings that have a same-usage token with the token and literal colours with theme variables, keeping its `prefers-reduced-motion` block and only the variables it needs (not all of `_root.css`). Add one `@import` after `./motion.css` in `styles.css`. Make sure only one animation runs on the element (`tw-animate-css` classes of a generated component may animate it too).
- Reduced motion zeroes every `--duration-*`; low-power mode (`data-low-power` on `<html>`) stops motion. A recipe that moves or blurs still ships its own reduced-motion guard.

`npm run lint:tokens` also fails on arbitrary `text-[<n>px]`, `rounded-[…]`, `z-[…]` (exceptions per file in `scripts/arbitrary-utilities.mjs`; add none without a reason line in the PR), a raw `<h1` outside `PageHeader`, an `EmptyState` without `#action`, and raw elements or old wrapper imports above a file's baseline.

## 3. The kit and the tools

- The part for each job, its key props and what it replaces: `src/components/ui/README.md` (the one copy; keep it current when a kit prop changes). A job with a part never gets a hand-built recipe.
- Thin wrappers (`AdminField`, `AdminChip`, `GlassCard`, `controls.ts` and others) stay for old call sites only; ESLint rejects a new import. List: `scripts/wrapper-imports.mjs`; ledger: `docs/wrapper-migration.md`.
- `src/lib/cn.ts` is the class merger. The bare `cn` import is an alias to it (`vite.config.ts`, `tsconfig.app.json`), so generated components use it unedited. It knows our scales; without that, tailwind-merge takes `text-meta` for a colour and keeps both of `rounded-md rounded-control`. A new step of a scale in `styles.css` goes into `createCn` there.
- Add a shadcn-vue component: `npx shadcn-vue@latest add <name> -y`; revert any change the CLI makes to `src/theme/styles.css` (`git checkout src/theme/styles.css`); pin every dependency it adds to an exact version in `package.json`; never import Google Fonts. Then render it from a kit part and add the part to the README.
- Third-party skills `shadcn-vue`, `transitions-dev` and `transitions-polish` are pinned in `skills-lock.json`, restored with `npx skills experimental_install -a claude-code -y` and git-ignored. Read `shadcn-vue` before adding or composing a generated component, `transitions-dev` before adding a motion recipe, `transitions-polish` before tuning motion that already exists.

## 4. Rules

The kit part for each job is in `src/components/ui/README.md` (the one table; a job with a part never gets a hand-built recipe).

**Touch and inputs**

- Every interactive element has a hit area of at least 44×44 px on a coarse pointer (padding or `::after`); every text input renders 16 px text on touch screens (a global rule in `styles.css`). OTP cells (60 px) and code editors are the exceptions.
- Helper text is one line (~60 chars); longer help goes behind a "?" button. An error replaces the hint. Optional fields say "(tùy chọn)".
- Disabled = `aria-disabled` + muted token pair with the reason visible (hint or `#note`), never native `disabled` on a button, never `opacity`. A busy button shows a spinner (`AppButton loading`).
- A pressed toggle (`AppButton pressed`, `Chip pressed`) = `bg-primary-soft` + `text-primary-soft-foreground` + `border-primary`. Tabs wear shadcn's tabs look (`Tabs.classes.ts`).

**Lists** (one pattern)

- A list page reads: `PageHeader` (title, one primary "Tạo <đối tượng>" in `#actions`), `FilterBar` (search left, filters, active-filter chips), `DataTable`, pager.
- The whole row opens the record through `rowTo` (in admin, its editor); the name cell stays a real link; no separate "Mở"/"Xem"/"Sửa" button repeats the row.
- Other row actions: at most one visible `AppButton size="sm"`, the rest in `RowMenu` ("Thêm thao tác"), destructive items last and red.
- Selection shows `BulkBar`; a bulk result is a toast with a count, per-row failures an inline `Notice` above the table.
- Tables: numbers right-aligned `font-mono tabular-nums whitespace-nowrap`; headers `text-meta text-muted-foreground`. Public lists with more than 4 columns stack to cards under 640 px; ranking boards keep sticky rank + name and scroll sideways. Queues (tickets, reports) keep master-detail; below `xl` the detail replaces the list and has a back bar.
- No horizontal page scroll from 320 to 1440 px.

**Create**

- Creating starts from the list's `PageHeader` primary, labelled "Tạo <đối tượng>", never from an always-open inline card or a row menu.
- A small record (8 fields or fewer) opens a `Drawer` (form + `SaveBar variant="footer" allowClean` + leave guard) that also edits it. A large record (problem, contest) has a create page with only the required fields and lands on the editor's first unfinished step. A short public create is a `Modal` + `#footer`; a long one (ticket, post) is its own page.
- Success navigates to the new record; a failure is an inline `Notice`.

**Save** (one commit model per screen: page, editor tab, drawer or dialog)

- Fields save through `SaveBar` + `useLeaveGuard`. The label is "Lưu" and the noun goes in the status text; "Hủy thay đổi" asks to confirm when more than one change is pending; an editor tab with unsaved changes shows a dot and the count.
- A SaveBar screen has no per-card Save button. A sub-record with its own lifecycle (webhook, test archive, file) opens in a `Modal` or `Drawer` with its own footer. A card on a tab without a page SaveBar may carry `SaveBar variant="footer"`, which is then the tab's one model.
- Instant actions (applied on click) are for on/off state, uploads and lifecycle actions (publish, freeze, rejudge, delete). Each one shows its state next to the control ("Đang hiển thị · áp dụng ngay"), confirms when it changes what other users see or cannot be undone (`ConfirmDialog`), and on a screen with unsaved edits is offered as "Lưu rồi <động từ>" or blocked with the reason. An on/off inside a form saved later is a `Checkbox`.
- Feedback: standing state or refusal → `Notice` next to its cause (`inline` for one line); form save → SaveBar text ("Đã lưu lúc 14:02", no toast); row, bulk and background actions → toast. A failure is an inline `Notice` next to its cause, never toast-only.

**Primary action**

- One primary per view, the right-most button of its row, with Cancel and secondary actions to its left (`gap-2`). Dialogs and drawers put the row in the footer, right-aligned; forms use the SaveBar; a one-field inline form puts its button right of the field; a page-level create goes in `PageHeader #actions`. Single-card auth forms use a full-width primary.
- Danger is never a form's primary. Destructive actions sit in a danger zone (the last section) or as the last `RowMenu` item, and never within 8 px of a neutral toggle.

**Destructive actions**

- Every destructive or irreversible action opens `ConfirmDialog tone="danger"`: the title asks the question, the body gives the consequence in one line, the confirm label is verb + object ("Xóa thẻ", "Gỡ liên kết Polygon", "Cấm bitcoder"), never "OK" or a bare "Xóa".
- Irreversible deletes of records that hold data (problems, contests, organizations) use `TypedCodeDialog`. A removal staged in a SaveBar form needs no dialog (the bar confirms); a reversible row or bulk action (hide, archive) needs none either, and its toast offers "Hoàn tác". `ConfirmDialog` only confirms; anything with fields is a `Modal`.

**Copy**

- Vietnamese first, through i18n (vi and en both), short and plain. One verb per action; shared verbs live in `common.*` only, namespaces never redefine them, and the kit reads no `admin.*` key:

  | Action                     | Verb                                                                            | Action                   | Verb             |
  | -------------------------- | ------------------------------------------------------------------------------- | ------------------------ | ---------------- |
  | Save edits                 | Lưu                                                                             | Create a record          | Tạo <đối tượng>  |
  | Close without acting       | Hủy                                                                             | Add a row to a form list | Thêm             |
  | Throw away edits           | Hủy thay đổi                                                                    | Open a record's editor   | Sửa              |
  | Delete                     | Xóa <đối tượng>                                                                 | Open read-only / all     | Xem / Xem tất cả |
  | Remove from a list, unlink | Gỡ (Gỡ liên kết)                                                                | Close a panel            | Đóng             |
  | Stop a running job         | Dừng (Dừng chấm)                                                                | Retry                    | Thử lại          |
  | Rejudge / rescore          | Chấm lại / Tính lại điểm                                                        | Copy                     | Sao chép         |
  | Apply / clear filters      | Áp dụng / Xóa bộ lọc                                                            | Undo                     | Hoàn tác         |
  | Send a message             | Gửi                                                                             | Submit a solution        | Nộp bài          |
  | Join a contest             | "Đăng nhập để tham gia" (anonymous), "Tham gia", "Vào thi" (joined and running) | Leave                    | Rời              |
  | Show / hide to users       | Hiện / Ẩn                                                                       | Mark read                | Đánh dấu đã đọc  |

- Lucide icons only (language marks through `LanguageIcon` excepted), no emoji, no text glyphs. `ExternalLink` only for links that leave the site.
- Dates: only `formatDate` presets from `src/lib/format-date.ts` (`short`, `date`, `datetime`; seconds only in logs), never `toLocale*String` or `Intl.DateTimeFormat` (`npm run lint:dates`). Lists and feeds use the one relative helper with the absolute value in `title`; detail pages and logs show the absolute value. Typed dates use `DateTimeField` (site zone, labelled "GMT+7").
- Numbers: `formatNumber` for every number, units and scores included; one space before a unit ("1,8 MB", "0,25 s"); scores through `formatFixed`/`scoreBelowFull`.
- Tones, one vocabulary: `neutral · accent · success · warning · danger · info`. `verdict-*` classes appear only in verdict parts (`lib/verdicts.ts` is the one source).
- Show a fact once per screen: a rating, time, language or status is not repeated in two blocks; an empty block is hidden or merged into the nearest relevant card.
- Empty states always offer one next step (`EmptyState`'s `#action`, `DataTable #emptyAction`; `lint:tokens` checks it); an unknown record id is a `StatePanel kind="notFound"` with a way back, never a bare line; a loading state is `QueryState` with a `#skeleton` shaped from the real component, never fixed pixel heights.
- Person names in mock-ups, placeholders, examples and fixtures shown on screen: only `bitcoder` (a handle, not a real-looking personal name).

## Page layout

The rules every page follows (spec: `.batch/redesign/SPEC.md` §1; archetypes there too):

1. **Width.** Public pages sit in `page-column` (max `--qh-page-max` 80rem, gutters 16/32 px, 24 px between blocks). Forms and settings add `[--page-width:var(--qh-page-form)]` (48rem), reading pages `[--page-width:var(--qh-page-reading)]` (45rem), a literal class on the same element. Admin tables use the full column, admin forms `max-w-(--qa-form)` (55rem), editors add the 240 px section rail (`w-60`). Auth uses `AuthLayout`'s `width` steps.
2. **Header.** One visible `PageHeader`: `crumbs` from `md`, `back` below, the title, a `meta` line of at most 4 facts, at most one primary in `#actions` (right-most), the rest in `overflow`, tabs in `#tabs` (never above the title), the record's logo, avatar or Bit in `#start`. Exceptions: the home page's `sr-only` header and auth cards.
3. **Sections.** 24 px between blocks (`gap-6`), `Card padding="md"` with `gap-4` inside, form fields `gap-5`. A section title is `Card title` + `#actions` (one `SeeAllLink`), or `PageSection` when the rows have no card. No card inside a card: inner items are rows (`divide-y divide-border`) or `Card variant="inset"`.
4. **Above the fold.** At 1440x900 the header and the first screen of the main job. At 390 the title and main content start within 600 px: at most one `Notice` and one strip between header and content.
5. **One column or a rail.** Lists, forms, boards and reading pages are one column. Only a record page gets `SplitLayout` (rail 20rem, at most 3 cards: action, facts, links). Below `lg` the action card comes first, facts join the header meta, links go last.
6. **Filters.** One `FilterBar` under the header: search, one `SegmentedControl` for the status choice, the rest behind a "Bộ lọc" `Popover`, active filters as removable `Chip`s; at most 4 controls visible.
7. **States.** `QueryState` with a `#skeleton` shaped like the block; `EmptyState` with one `#action` for the main list, other empty blocks hidden; a failure is a `Notice` with "Thử lại"; an unknown id is `StatePanel kind="notFound"`. One Bit per view.
8. **Phone (under 640 px).** One column, `back` instead of crumbs, actions wrap under the title, `Tabs overflow="menu"`, tables over 4 columns `stack="card"`, boards scroll sideways inside `ScrollRegion`; no sideways page scroll from 320 px.
9. **Calm density.** Kit defaults (36 px controls, 32 in admin), text no smaller than `text-caption` except counts; at most 7 visible tabs, 7 public table columns, 5 chips in a row and 2 content columns.

## 5. Process

- Explore visual changes as mock-ups built with the stageshow skill (faux product UI, stills or short animations, kept outside the repo in `.batch/`). Pick the option yourself, record it in `docs/decisions.md`, then port it to real Vue components with the tokens and primitives above. The mock-up is the reference for the port, not code to copy: stageshow is React; this app is Vue.
- Check a port against its mock-up: screenshot the real page at the mock-up's width and compare.
- Pure UI fixes need no new tests, but fix every spec the change breaks.
- Take screenshots at 390 and 1440 px and look at them before calling it done.
- Run `npm run lint` before a PR.
