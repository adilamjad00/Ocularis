# Progress

Last updated: Sat 12 Dec 2026, evening PKT. Code freeze Sun 08:30, submit by 09:30, deadline 10:00.

Legend: `[x]` done and verified · `[ ]` not done · `[~]` partly done (see note).

## Credit ledger

Olostep trial: 500 credits. **Rule: build and submit within these. No top-ups.**

| Spent on | Credits |
|---|---|
| Gate, first calls, onboarding, rival discovery | ~151 (dashboard showed 349 left after these) |
| Feed tests and 3 scans | ~30 |
| Complaint radar (reported by Search) | 62 |
| Scan from the scout list (8 stores + Sapphire's missing feed) | 9 |
| **Left, by our count** | **~246** (check the dashboard) |

| Still planned | Credits |
|---|---|
| Live run tests on a machine with `LIVE_SCAN=1` | ≤ 8 |
| Sunday morning scan | 8 |
| Demo-day live run | ≤ 8 |
| **Planned total** | **≤ 24**, leaving a reserve of 200+ |

Hard stops: no `llm_extract` in loops, no new radar searches, no Olostep calls from the public site.

## Phase 0: Setup and feasibility gate

- [x] Next.js 16, Tailwind, TypeScript scaffold; plan locked in [PLAN.md](PLAN.md)
- [x] Olostep client with 60 s timeout, 1 retry, on-disk cache (`metered()`)
- [x] Fix: package marked as ES module so scripts run
- [x] `npm run gate`: product read on Khaadi, Sapphire, Limelight
- [x] `npm run gate`: complaint search returns real reviews
- [x] Decision: stay with fashion (gate passed)
- [x] Fixes found by the gate: one-type-per-field schema, `SG` location for PKR, product URL discovery, retry over sold-out items

## Phase 1: Onboarding and rival discovery

- [x] Brand profile from the brand's own page (`onboard`)
- [x] 5 to 8 rivals with store URLs via Answers (`findRivals`); `NOT_FOUND` stays null
- [x] Rival list cleaned in code: no self, no repeats (`parseRivals`, tested)
- [x] Scout result feeds the scan (`data/stores.json`); a store without a feed is tried once, then skipped (Sapphire)
- [ ] Brands other than Limelight tried end to end (skipped: costs ~40 credits per brand)

## Phase 2: Catalog and price table

- [x] Shopify `/products.json` reader: 250 products for 1 credit
- [x] Fix: wrapped lines in Olostep text output
- [x] Fix: `country=PK` for local prices (Sana Safinaz was +15%)
- [x] Segments from titles, price position by segment, sale and sold-out summary
- [x] Snapshot diff: new, price down/up, sold out, restocked (tested)
- [x] Scan of 8 stores, about 2,000 products, 8 credits
- [x] Prices checked against direct fetches, one product per store
- [ ] Non-Shopify rivals (Khaadi, Sapphire): out of scope for the hackathon

## Phase 3: Morning brief

- [x] Facts computed in code, each with source product links
- [x] Groq writes three actions from the facts
- [x] Grounding check: unknown facts or invented numbers (digits and words) are rejected
- [x] Brief page: actions with sources, price table, stores table, "coming next" cards
- [x] Checked on desktop and mobile widths
- [ ] Overnight changes in the brief (needs Sunday's scan)

## Phase 4: Customer pain radar

- [x] Olostep Search with page text, 3 queries, 62 credits
- [x] Snippets: duplicates removed, pages take turns, store pages and same-name foreign shops skipped
- [x] Model labels comments into fixed categories only; code counts and keeps quotes
- [x] Page-brand check stops one brand's reviews counting against another
- [x] Batches of 20 with retry, survives Groq's 8,000 tokens a minute
- [x] Complaints feed the brief and have their own page section
- [~] Evidence is thin: 7 pages; rival themes rest on one page each

## Phase 5: Live run, trace, export

- [x] Credits and seconds shown in the page footer
- [x] "Run now" button streaming each step with seconds and credits (`/api/run`)
- [x] Credit-safe: without `LIVE_SCAN=1` the run replays the saved scan and never calls Olostep
- [x] At most one run every 10 seconds; errors show a plain message, details stay in the server log
- [x] CSV export: price position by segment with each rival's median (`/api/prices`), formula-safe
- [ ] Live mode (`LIVE_SCAN=1`) exercised through the button (its feed calls are the ones `npm run scan` already proved)

## Phase 6: Always on (optional)

- [x] Scan diffs against an older snapshot (the core of "overnight")
- [ ] Olostep Monitors and webhook: cut unless everything else is done by 23:00

## Phase 7: Ship

- [x] README, CLAUDE.md, architecture, plan, demo runbook
- [x] Code on GitHub (`main`)
- [x] Shared run logic (`src/lib/run.ts`) used by `npm run brief` and the button
- [ ] Latest work committed and pushed (owner does this)
- [ ] Deployed to Vercel, public URL checked
- [ ] Backup video recorded
- [ ] Sunday 06:30: scan and brief, review the three actions
- [ ] 08:30 code freeze
- [ ] Posts written, submission form sent by 09:30

## Measured

| What | Result |
|---|---|
| Product page via `llm_extract` | 10 credits, 6 to 26 s |
| Product feed scrape | 1 credit, 250 products |
| Full scan, 8 stores | 8 credits |
| Answers, rival list | 20 credits, ~17 s, 8 real rivals |
| Onboarding extract | 10 credits, ~8 s |
| Complaint radar | 62 credits; 7 relevant pages, 54 snippets, about 30 complaints |
| Groq brief, `openai/gpt-oss-120b` | 2.5 to 7 s |

## Decisions

| Decision | Why |
|---|---|
| Stay with fashion | Gate passed on all three brands |
| Shopify feed instead of Map + `llm_extract` per product | ~300x cheaper and faster |
| Scrape from `SG`; `country=PK` on feeds | Local PKR prices |
| Groq `openai/gpt-oss-120b` | The key provided; fast |
| Facts in code; model only picks, words and labels | Every figure checkable; model output untrusted |
| Commit `data/` (brief, pains, snapshots) | The deployed page and Sunday's diff need them |
| Public site never calls Olostep | Anyone could spend the credits |
| Rival list saved to `data/stores.json` | Scout runs once (30 credits); every scan reuses it |
| Owner commits and pushes by hand | Owner's choice |

## Known issues

- Feeds give only the newest 250 products; figures describe new listings.
- Khaadi and Sapphire aren't Shopify, so they're missing from the price table.
- Premium rivals pull the median up, so price gaps look large.
- Segments are title rules; unmatched products are skipped.
- Brief wording and complaint counts vary a little between runs.
- Some quotes keep Trustpilot page furniture ("Review of LIMELIGHT ... 16 hours ago").
