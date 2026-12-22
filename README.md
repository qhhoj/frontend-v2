# QHHOJ frontend

The web app of [qhhoj.com](https://qhhoj.com), an online judge: Vue 3, TypeScript, Vite, Tailwind 4 and shadcn-vue.
It talks only to [backend-v2](https://github.com/qhhoj/backend-v2), under `/api/internal`.

## Run it

You need Node 22.13 or newer and a backend on `http://localhost:3000`, started with `SITE_URL=http://localhost:5173`
and `COOKIE_SECURE=false`.

```
npm ci
npm run dev        # http://localhost:5173; API_ORIGIN=http://localhost:3001 picks another backend
```

Open exactly `http://localhost:5173`. The backend compares the browser's origin with `SITE_URL`, so every form fails
with `csrf_failed` on `127.0.0.1`.

## How a page gets its data

```mermaid
flowchart LR
  Page["features/&lt;area&gt;/*.vue"] --> Queries["features/&lt;area&gt;/*.queries.ts<br>TanStack Query"]
  Queries --> Api["api/&lt;area&gt;.api.ts"]
  Api --> Client["api/client.ts"]
  Client --> Backend[(backend-v2)]
  Backend -- live events --> Events["api/events.ts"]
  Events -- refresh --> Queries
```

Data from the server lives only in TanStack Query. Pinia holds what belongs to the browser: session, theme, language.
The API types come from `src/api/generated/openapi.json`, a copy of the backend's contract.

## Folders

| Folder in `src/`     | What is in it                                                                           |
| -------------------- | --------------------------------------------------------------------------------------- |
| `features/<area>/`   | The pages of one area, their parts and their queries                                    |
| `features/admin/`    | The staff area: `admin-screens.ts` lists every screen, `admin-access.ts` who may use it |
| `features/shell/`    | Header, menus, account changes                                                          |
| `api/`               | HTTP client, live events, one file of calls for each backend area                       |
| `components/ui/`     | The UI kit: every button, field, table and dialog ([list](src/components/ui/README.md)) |
| `components/shadcn/` | Generated shadcn-vue components; never edited by hand                                   |
| `components/`        | Shared parts that know the judge: verdicts, users, statements                           |
| `lib/`               | Pure helpers: dates, scores, verdicts, ratings, ranking cells                           |
| `router/`            | Routes, guards, safe redirects                                                          |
| `stores/`            | Pinia stores                                                                            |
| `i18n/`              | Vietnamese (default) and English texts; `i18n/admin/` for the staff area                |
| `theme/`             | Colours, sizes, motion, the light and dark themes                                       |
| `mascot/`            | Bit, the pixel mascot, and the user avatars made from it                                |

`scripts/` holds the repo's own lint rules and the deploy scripts.

## Where to change what

| To change                     | Look in                                                                    |
| ----------------------------- | -------------------------------------------------------------------------- |
| A route, or who may open it   | `router/routes.ts`, `router/guards.ts`                                     |
| A backend call                | `api/<area>.api.ts`; after a backend change run `npm run api:gen`          |
| A text                        | `i18n/vi.json` and `i18n/en.json`, always both                             |
| The text of a backend refusal | `errors.<code>` in both language files                                     |
| How a date reads              | `lib/format-date.ts`                                                       |
| Verdict names and colours     | `lib/verdicts.ts`                                                          |
| Rating tiers                  | `lib/rating-tiers.ts`                                                      |
| The ranking table             | `features/contests/RankingTable.vue`, `lib/ranking-cells.ts`               |
| Live submission status        | `api/use-submission-status.ts`                                             |
| A colour, radius or font size | `theme/themes/*.css`, `theme/tokens.css`, `theme/styles.css`               |
| Low-power mode                | `theme/low-power.ts`                                                       |
| A new staff screen            | `features/admin/admin-screens.ts`, `admin-routes.ts`, `shell/admin-nav.ts` |

## Commands

| Command             | What it does                                                                              |
| ------------------- | ----------------------------------------------------------------------------------------- |
| `npm run check`     | Everything CI checks: lint, types, unit tests                                             |
| `npm run prepush`   | Fixes and lints only the files you changed                                                |
| `npm test`          | Unit tests: dates, scores, verdicts, the submit path                                      |
| `npm run build`     | Type check and production build in `dist/`                                                |
| `npm run api:gen`   | Copies `../backend-v2/openapi.json` here and writes the types; commit the copy            |
| `npm run api:types` | Writes the types from the committed copy, for a bare `vitest` or `vue-tsc` in a new clone |

## Deploy

A push to `main` deploys qhhoj.com and a push to `staging` deploys staging.qhhoj.com, once CI has passed.
Staging uses the production API, so everything you save there is real.

## Licence

AGPL-3.0 ([LICENSE](LICENSE)). The language logos keep their own licences:
[`src/assets/languages/LICENSES.md`](src/assets/languages/LICENSES.md).
