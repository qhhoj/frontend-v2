---
name: qhhoj-web-style
description: Use for any QHHOJ frontend UI work — building or changing Vue components, pages, styles, Tailwind classes, layouts or mock-ups, public or admin. Holds the owner's design choices and the one pattern for each kind of page, list, form and dialog.
---

# QHHOJ web style

The look is shadcn-vue: neutral greys, Inter, light and dark, one accent colour (`primary`). Motion follows
transitions.dev. The kit in `src/components/ui/` has one part for each job ([list](../../../src/components/ui/README.md)).
`npm run lint:rules` refuses most mistakes with colours, sizes, raw elements and old wrappers, and names the right class.

## The owner's choices

- **No coloured side bar** on a row, card, header or menu item. Use a light tint with a chip or a dot.
- The owner rejected an earlier redesign because it was too dense, hard to navigate and dated. Keep pages calm.
- The border of an input is a light hairline on purpose. Do not make it darker.
- "New judge" is a drawer opened from the list of judges.
- Bit, the mascot, is original art. Never use the Claude or Anthropic mark, and never present Bit as theirs. Its
  sprite colours are the same in every theme. One Bit in each view.
- In examples and mock-ups the only person is `bitcoder`.

## Colour means state

| State                                                    | Tone                   |
| -------------------------------------------------------- | ---------------------- |
| Running, online, solved, accepted, a gain                | `positive` (green)     |
| Upcoming, scheduled, pinned, for information             | `info` (blue)          |
| Partial, attempted, waiting, near a limit                | `warning` (amber)      |
| Failed, wrong, banned, over a limit, a loss              | `destructive` (red)    |
| Ended, archived, off                                     | muted, no tint         |
| Yours, current, selected                                 | `primary`              |
| A kind without an order (tag, problem type, organization)| `tagToneOf(name)`      |

- These are the class names. As a `tone` prop the same four are `success`, `info`, `warning` and `danger`.
- Rows take their tint from `lib/row-cue.ts`. Verdict colours come only from `lib/verdicts.ts`.
- Never show a state by colour alone: add a word, a chip or an icon.
- Time, memory, language and other facts stay neutral.
- Use the names of shadcn (`bg-card`, `text-muted-foreground`, `border-border`). A component never knows the theme, so it
  has no `dark:` colours. Colour values live only in `src/theme/themes/`.
- Write class names in full. Tailwind cannot see a name built from pieces.

## Pages

1. One `PageHeader` comes first: the title, at most four facts, at most one primary action at the far right, then the tabs.
2. One column. Only the page of one record (a contest, a problem) has a side column (`SplitLayout`, at most three cards).
3. The main job starts on the first screen: at most one `Notice` above it.
4. No card inside a card. Use rows, or `Card variant="inset"`.
5. Show a fact once on a page. Hide an empty block, except in the main list.
6. Loading is `QueryState` with a skeleton shaped like the content. An empty list offers one next step. An unknown record
   is `StatePanel kind="notFound"` with a way back.
7. Widths: forms take `[--page-width:var(--qh-page-form)]`, reading pages `[--page-width:var(--qh-page-reading)]`.
8. On a phone: one column, tables with more than four columns become cards, no sideways scroll of the page from 320 px.

## Lists

- `PageHeader`, then `FilterBar` (search, at most four visible controls), then `DataTable` with its pager.
- A click on the row opens the record (`rowTo`), and the name is a real link. There is no extra "Xem" or "Sửa" button.
- A row shows at most one other button. The rest go in `RowMenu`, with destructive items last.
- Numbers are right-aligned, in `font-mono tabular-nums`.

## Forms

- One way to save on each screen: `SaveBar` with `useLeaveGuard`. The button says "Lưu".
- A record with eight fields or fewer is created and edited in a `Drawer`. A problem or a contest gets a page with only
  the required fields first.
- A switch that acts at once says so next to it, and asks first when other users will see the change.
- A failure shows as a `Notice` next to its cause, never only as a toast. A toast is for row, bulk and background actions.
- A disabled control stays visible and says why (`disabledReason`).
- Hints are one line. An error replaces the hint. Optional fields say "(tùy chọn)".

## Destructive actions

- `ConfirmDialog tone="danger"`: the title asks, the body gives the consequence in one line, the button is a verb and an
  object ("Xóa thẻ"), never "OK".
- Deleting a problem, a contest or an organization uses `TypedCodeDialog`.
- An action that can be undone needs no dialog: its toast offers "Hoàn tác".

## Words on the page

Vietnamese first, short and plain, in both language files. Shared verbs live in `common.*`.

| Action                     | Verb             | Action                | Verb              |
| -------------------------- | ---------------- | --------------------- | ----------------- |
| Save                       | Lưu              | Create a record       | Tạo <đối tượng>   |
| Close without acting       | Hủy              | Add a row to a form   | Thêm              |
| Throw away edits           | Hủy thay đổi     | Edit                  | Sửa               |
| Delete                     | Xóa <đối tượng>  | Unlink                | Gỡ                |
| Rejudge / rescore          | Chấm lại / Tính lại điểm | Retry         | Thử lại           |
| Submit a solution          | Nộp bài          | Undo                  | Hoàn tác          |

- Dates only through `formatDate` and `formatClock`, numbers through `formatNumber`, scores through `scoreBelowFull`.
- Icons are Lucide icons, never emoji or text signs. Programming languages use `LanguageLabel`.

## Touch and access

- Everything you can press is at least 44 × 44 px on touch. Inputs show 16 px text there, or iOS zooms in.
- Never remove the focus ring. An `IconButton` needs its `label`.

## Motion

Kit parts bring their own motion. A page writes no keyframes and no `transition-all`. A changing number is
`AnimatedNumber`, a success is `SuccessCheck`. With reduced motion or in low-power mode nothing moves.

## Adding to the system

- **A shadcn part:** `npx shadcn-vue@latest add <name> -y`. Undo what it did to `src/theme/styles.css`, pin the versions it
  added, and wrap it in a kit part.
- **A kit part:** put it in `src/components/ui/` and in its README.
- **A motion recipe:** read it in the `transitions-dev` skill and copy its CSS to `src/theme/transitions/`, with our
  tokens and its reduced-motion block.
- **A theme or an accent:** follow the comment on `THEMES` in `src/theme/registry.ts`; `npm test` checks contrast and
  missing colours.
