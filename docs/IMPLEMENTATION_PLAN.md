# Implementation plan: from now to submission

Written Sat 12 Dec, ~17:00 PKT. Freeze code Sun 08:30, post and submit by 09:30, hard deadline 10:00. Status of finished work is in [PROGRESS.md](PROGRESS.md).

Each step is small enough to commit on its own. Run `npm test`, `npm run typecheck` and `npm run build` before each commit.

## Credit budget

About 320 credits left when written; about 255 after the radar (confirm on the dashboard).

| Use | Credits |
|---|---|
| Pain radar: 3 searches with 5 scraped pages each | ~60 |
| Test scans tonight | ~8 |
| Morning scan | 8 |
| Live demo run (feeds cached per hour, so usually 0) | 0 to 8 |
| Buffer for retries and surprises | ~100 |
| **Total planned** | **~185** |

Never put `llm_extract` in a loop. If a step needs more than its budget, stop and decide first.

## Saturday evening

### 1. Pain radar (17:30 to 20:00): done, 62 credits
Customers' complaints about the brand and its rivals, grouped into themes.

- `calls.ts`: `searchPages(query)` with `scrapeOptions: { formats: ["markdown"] }`, `limit: 5`, through `metered()`.
- Queries: `"<brand> order complaint"`, `"<brand> review delivery refund"`, one for the top rivals. Trustpilot and complaint.pk came back in the gate.
- `src/lib/pains.ts` (pure): split pages into snippets; `groundThemes()` keeps a theme only if every quote is a verbatim substring of a fetched page and it has at least 2 distinct source links. Count = distinct links.
- `advise.ts` or a new `themes.ts`: Groq groups snippets into themes (delivery, quality, refunds, sizing, service), structured output.
- Add the top themes as facts in `buildFacts`, so an action can cite them; add a "Customer pain" section to the page.
- **Done when:** at least 3 themes with 2+ links each for Limelight, tests for `groundThemes`, under 70 credits.

### 2. Feed the scout result into the scan (20:00 to 20:45): done, 9 credits
- `scout` writes `data/stores.json` (own brand first, then rivals with a URL).
- `scan` reads it when no arguments are given; skips stores without a Shopify feed and says so.
- **Done when:** `npm run scout -- https://www.limelight.pk && npm run scan` works with cached scout output and costs only the feed credits.

### 3. Live run with a step trace, plus CSV (20:45 to 23:00): done, 0 credits
This is the "agent at work" moment for judges.

- `src/app/api/run/route.ts`: streams steps as they finish (read each store, compare, write actions) with seconds and credits per step. Feeds are cached per hour, so a rerun is free.
- Page: a "Run now" button showing the trace, then the fresh actions.
- `src/app/api/prices.csv/route.ts`: the price position table and per-store summary as CSV.
- On Vercel the file system is read-only: return the new brief in the response, don't write `data/brief.json`.
- **Done when:** clicking "Run now" locally finishes in under 30 s and shows each step; CSV opens in a spreadsheet.

### 4. Deploy (23:00 to 23:45)
- Vercel, from the GitHub repo. Set `AI_MODEL` and `AI_PROVIDER_KEY` so "Run now" can write actions. Do **not** set `LIVE_SCAN` or `OLOSTEP_API_KEY` there: the public run then replays the saved scan and can never spend credits.
- **Done when:** the public URL shows the brief and the CSV downloads.

### 5. Backup video, first cut (23:45 to 00:30)
Record the 2-minute script in [DEMO.md](DEMO.md) with the current brief, in case the morning goes wrong.

## Sunday morning

| Time (PKT) | Step |
|---|---|
| 06:30 | `npm run scan`, then `npm run brief`. Overnight changes now appear in the facts |
| 06:45 | Read the three actions. If one is weak, run `npm run brief` again (free) and keep the best |
| 07:00 | Commit `data/` and push; check the deploy updates |
| 07:30 | Re-record the video if the brief now shows overnight changes |
| 08:30 | **Code freeze** |
| 09:00 | Posts and submission form |
| 09:30 | Submitted |

## Cut lines

Cut in this order if behind:

1. Monitors and webhook diff: dropped unless steps 1 to 4 are done by 23:00. The pitch can say "the scan already diffs snapshots; Monitors make it event-driven".
2. The streamed trace: keep "Run now" with a simple spinner and the CSV.
3. Pain radar rivals query: keep the brand's own complaints only.

Never cut: the deployed URL, the cached showcase brief, the backup video.

## Risks

| Risk | Mitigation |
|---|---|
| Credits run out | Budget above; every call cached; morning scan is 8 credits |
| A store blocks or changes its feed | The scan skips failed stores and still writes a snapshot if the brand's own feed works |
| Groq slow or down during the demo | The page always shows the last saved brief; the live run is extra |
| Model gives weak advice | Grounding stops invented numbers; a person reviews before the demo |
| Judges expect an autonomous agent | Show the live run trace and explain why facts are computed in code: cheaper, checkable, safe |
