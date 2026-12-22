# QHHOJ frontend: instructions for Claude

Read [README.md](README.md) for the folders and the commands. This file holds only what the code cannot tell you.

## Checks

- Before you push: `npm run prepush`, then `npm run check`.
- One spec: `npx vitest run src/lib/format.spec.ts`. In a new clone run `npm run api:types` first.
- Changed how something looks? Follow the `qhhoj-web-style` skill, and look at screenshots at 390 and 1440 px.
- Unit tests cover maths, verdicts, the submit path and the shared parts; there are no browser tests. A bug fix gets a
  small spec when the bug could come back unseen.

## Rules that no check will catch

**Data and accounts**

- A query with data that differs by viewer has the viewer id in its key. Without it, one account sees another's data
  after a sign-in on the same page.
- A failed background refetch must not replace a page that already has data: typed text would be lost.
- Every form with typed text uses `useLeaveGuard`. A save that succeeds clears only what it sent, not what was typed since.
- Contest phases and countdowns read `serverNow()`, never `Date.now()`: the clocks of school computers are wrong.
- User HTML goes only through `UserContent`. The backend cleans it; this app does not.

**Scores**

- A score just below the maximum must not print as the maximum: use `scoreBelowFull`, not rounding.
- `AC` does not mean full points: use `isPartial`.

**Contracts with backend-v2**

- `src/api/generated/openapi.json` must equal the file of a released backend. A change that needs a newer API waits for
  that release and its deploy.
- A new backend error code shows a general message until `errors.<code>` exists in both languages.
- A route with a secret in its address goes in `LINK_CREDENTIAL_ROUTES`, calls `useNoReferrer()`, and is listed in the
  backend's `CREDENTIAL_ROUTES`, or the secret lands in a log.
- A new accent colour must also be in the backend's `APPEARANCE_ACCENTS`, or saving it fails.
- Editing the inline script in `index.html`, even a comment, changes its hash. Add the new hash to
  `deploy/nginx/qhhoj.conf` in the backend first, keep the old one, and deploy that.

**Traps**

- `staging` runs on the production API and data. Never test a write there.
- A new size, radius or shadow step in `theme/styles.css` also goes in `lib/cn.ts`, or merged classes vanish silently.
- The theme ids `clay-light` and `clay-dark` are stored in accounts: never rename them. `dark:` follows
  `html[data-theme]`, not a `.dark` class.
- The digit lists of the avatars are never reordered or extended: that changes every user's avatar.
- The agent skills in `skills-lock.json` are never committed. One licence forbids it and this repo is public. Restore
  them with `npx skills experimental_install -a claude-code -y`.

## Style

- One component does one job. Move logic with state into a `use-*.ts` file next to it.
- Import from `components/ui/`. Never restyle a generated component from `components/shadcn/` in a page.
- Never raise a number in `scripts/raw-element-baseline/`: use the kit part that the message names.
- A comment says why, in one or two short lines. No history, no ticket numbers, no plan codes.
- Vietnamese is written first and with the tone mark on the main vowel: hóa, xóa, khỏe. Quotes are “ ”.

## Words

| Word          | Meaning                                                                      |
| ------------- | ---------------------------------------------------------------------------- |
| Ranking       | The table of one contest                                                     |
| Leaderboard   | The table of all users by rating                                             |
| Ghost         | An imported row of someone who took part elsewhere; it has no account        |
| Replay        | A finished contest played back; not a virtual participation                  |
| Balloon       | The real balloon a volunteer brings for a solved problem                     |
| Official mode | A state of the whole site during an official contest; it locks some controls |
| pp            | Performance points                                                           |
