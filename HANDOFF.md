# Spiders Curling: project handoff

Paste this into a new Claude project as its knowledge or instructions. Date written: 2026-12-15.

## 1. What this is

A Next.js PWA for a 6-man rec curling team, the **Spiders** (Lars is the organizer and a player). Four play each game and two sit out. The app tracks:

- the schedule and lineups (who plays, who sits)
- scores, including end-by-end linescores
- "Jugulator", the beer jug counter
- league standings pulled from the league's published Google Sheet
- season stats (MVP, Jinx, plus/minus)
- web push notifications and reminders
- a calendar feed (ICS)

Nobody on the team had installed it as of early December 2026. Treat it as pre-launch and low-stakes.

- **Live site:** https://spiders-curling.vercel.app
- **Repo:** github.com/larsjohnston/spiders_curling
- **Team:** "Johnston, L.", Division C
- **Time zone:** America/Edmonton (Alberta stays on UTC−6 year-round after Nov 2026)

## 2. Stack

- Next.js **16.4.6** (pinned), React 19.3, TypeScript, App Router, server actions, `useActionState`
- Supabase Postgres, accessed **server-side only** with the service role key. Project `abtscvfpqdxpxcivebdj` ("Herding_Cats"). All tables are prefixed `curling_`.
- Vercel hosting. Project `spiders-curling` (`prj_0phlPtW6yYq5Rjk5WkX1bajLub4A`, team `team_EVsXBTvNrtKoN6bciUT9LnKA`).
- Web push via `web-push` and VAPID keys
- pg_cron calls `/api/cron/reminders` hourly
- Tests: vitest (48 passing at last check). `npm run typecheck`, `npm run lint`, `npm test`.

### Environment variables (names only, values live in Vercel)

`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `TEAM_PIN`, `COOKIE_SECRET`, `CRON_SECRET`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`.

Never put the service role key in client code.

## 3. Git and deploy workflow (important, slightly unusual)

- Lars refused to change the GitHub default branch or the Vercel production branch. Do not suggest it again.
- **Vercel production branch is `claude/dazzling-dijkstra-fs2rkf`.** `main` also builds, but only as a non-production deployment.
- Every change must be pushed to **both**:
  1. Commit on `main`, `git fetch`, `git rebase origin/main`, push `main`.
  2. Reset a local branch to `origin/claude/dazzling-dijkstra-fs2rkf`, cherry-pick the commit onto it, push it.
- The remote branches carry unrelated permission-settings commits from another session. Cherry-pick rather than merge.
- Last known state: `36d117d` on `main`, `ccb7e13` on the deploy branch. Both deployed and verified.
- Commit trailers: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. Don't pass Lars's email as git author flags (a privacy hook blocks it). Use the configured default identity.
- The Vercel MCP `update_project` cannot set the production branch, and the `VERCEL_TOKEN` env var is invalid for the API.

## 4. Data and sources

### League sheet
A published Google Sheet. Tabs:

| Tab | gid |
|---|---|
| Sch-Sq1 | 1418151424 |
| C-Sq1 | 1235377529 |
| Sch-Sq2 | 1966243555 |
| C-Sq2 | 1710800461 |

Square 3 tabs will appear later. The season preview needs the sheet URL filled in the `#sheetUrl` field.

### Season naming
"2026/27 1st Square", "2026/27 2nd Square", "2026/27 3rd Square". `seasonYear()` returns the first word (`2026/27`). Squares are numbered 1, 2, 3 (`lib/squares.ts`).

### Supabase tables (`curling_*`)
Games, players, lineups, push subscriptions, and `curling_league`. The `curling_league` table is a key/value store with keys:
- `config`: current season config
- `snapshot`: live league snapshot
- `snapshot:<season name>`: archived snapshot per square

**`startSeason` archives the outgoing snapshot before saving the new config.** This is why Square 1's data survives. It was lost once when Square 2 started, then rebuilt from the Sq1 tabs. `syncLeague` upserts both `snapshot` and `snapshot:<current season>` together.

Migrations are in `supabase/migrations/0001`–`0006`. `0006_ends.sql` added `curling_games.ends jsonb`. Apply with the Supabase MCP `apply_migration`. `execute_sql` works for SELECT, UPDATE, INSERT, DELETE.

### Current season: Square 2 (started Dec 1, 2026)
8 games plus a bye on Jan 5:

| Date | Opponent | Lineup |
|---|---|---|
| Dec 1 | Lind | Lars, Mendy, Tamags, Egg (scored 5–7, 2 jugs) |
| Dec 15 | Dickson | Lars, Ostash, Tamags, Tup |
| Jan 12 | Minshull | Ostash, Mendy, Egg, Tup |
| Jan 19 | Tkachyshyn | Lars, Tamags, Egg, Tup |
| Jan 26 | Brett | Ostash, Mendy, Tamags, Tup |
| Feb 2 | Thorburn | Lars, Ostash, Mendy, Egg |
| Feb 9 | Edgerton | Lars, Tamags, Egg, Tup |
| Feb 16 | Fish | Ostash, Mendy, Tamags, Egg |

Players: Lars, Ostash, Mendy, Tamags, Egg, Tup.

Lineups can be edited from the app. Direct SQL changes to lineups hit unique constraints (game_id+player_id and game_id+position), so delete the rows and reinsert.

## 5. Features and where they live

| Feature | Files |
|---|---|
| Home page: next games, standings, record, Jugulator total, previous games | `app/page.tsx`, `components/Standings.tsx`, `components/GameCard.tsx` |
| League tab with Square 1/2/3 tabs, matrix, schedule, sync footer | `app/league/page.tsx`, `lib/squares.ts`, `lib/data.ts` (`getSnapshotFor`) |
| MVP, Jinx, plus/minus (whole-year running total, **not** per square) | `lib/stats.ts`, `app/league/LuckyCharms.tsx` |
| Jugulator counter: +/− on every game card, any time, saves on tap. Year total on home page | `components/JugCounter.tsx`, `setJugs` in `app/actions.ts`, `getYearJugs` |
| Scoring: "Final score" or "End by end" toggle, up to 10 ends, live totals | `app/games/[id]/score/ScoreForm.tsx`, `lib/ends.ts`, `components/Linescore.tsx` |
| Standings-movement pushes ("Spiders climb to 2nd in Division C…") | `lib/standings.ts`, `lib/leagueRun.ts` |
| Announce page: PIN-guarded one-off push to everyone | `app/announce/`, `announce()` in `app/actions.ts` |
| Calendar feed (ICS) | `app/cal`, `lib/ics.ts` |
| Offline shell: network-first pages, cache-first assets, `/offline` fallback, banner | `public/sw.js`, `app/offline/`, `components/OfflineBanner.tsx` |
| Reminders and "can't make it" excuses | `lib/reminder.ts`, `lib/excuses.ts` |
| Logo and icons | `public/icon-*.png`, `logo-128.png`, `app/favicon.ico` |

Notes:
- The unlock/PIN flow guards the organizer actions (score entry, lineups, announce, season start). The PIN is the team PIN in `TEAM_PIN`; Lars knows it.
- Stats count only games with entered scores. `playerRecords` sorts by win %, then difference, then games, then sort order.
- Record on the home and Season pages is still **per square**. Stats and Jugulator are **whole year**. Lars asked for stats and Jugulator to run all year. He has not said whether record should too.

## 6. Gotchas learned the hard way

- **React 19 form reset:** forms reset after server actions. Forms here use `submitWithoutReset` or call actions manually.
- Next.js 16.4.2 stopped the build with a security notice. Pinned to 16.4.6.
- `PageProps<"/league">` gives `searchParams` as a Promise.
- `cache()` is used for per-request dedupe in `lib/data.ts`.
- The league sync clear-score path also sets `ends: null`.
- Outlook's tool rejected the `America/Edmonton` time zone name. UTC times worked.
- A fresh deploy can briefly 404 new routes. Wait for the deployment to finish.
- The local test stack (Postgres + PostgREST) was wiped on a container reset. Recent features were verified against the live site with Playwright instead (via `createRequire("/opt/node22/lib/node_modules/")`).

## 7. Current status and open items

- Everything requested so far is deployed and verified.
- **Last user report:** "Lucky charms aren't appearing on square 2". It could not be reproduced. The live League page shows "MVP & Jinx · 2026/27 season" above the square tabs on all three tabs (Ostash MVP 4–1 +15, Tamags Jinx 1–3 −5). The section was renamed from "Lucky charms" and the 🍀 became 🏆. Most likely cause is a stale cache on the phone. If Lars still doesn't see it, ask what he sees. If he wanted Square 2 games only, that reverses his "running total all year" instruction, so confirm first.
- Open questions for Lars (none urgent):
  - Should the home page and Season page record also run across the whole year?
  - Quips and push titles still say "jugs" in places. Rename to Jugulator?
  - He has five Outlook events for his games (Dec 1, Dec 15, Jan 19, Feb 2, Feb 9). If he switches to the ICS feed, delete those five.
- Square 3 will start in about February. Starting it is done from the Season page, and archiving the Square 2 snapshot is automatic.

## 8. How Lars likes to work

- Short, direct messages. He gives a feature request and expects it deployed.
- He checks on his phone, so mobile layout matters.
- Don't expand scope beyond what he asks. Confirm before reversing something he specified.
