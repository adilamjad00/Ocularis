# Architecture

Nazar is a batch pipeline, not a long-running agent. Scripts read the web through Olostep, save plain JSON to `data/`, and a Next.js page renders the result. A model is used in two places only, both behind validation: wording the brief's actions, and (in onboarding) reading a brand profile.

```
             Olostep                          plain code                    Groq
 ┌──────────────────────────┐   ┌───────────────────────────────┐   ┌────────────────┐
 │ scout: Scrape+llm_extract│   │                               │   │                │
 │        Answers (rivals)  │   │ catalog.ts                    │   │ advise.ts      │
 │ scan:  Scrape of each    │──▶│  parseFeed → segments, prices │──▶│  picks + words │──▶ data/brief.json ──▶ page.tsx
 │        /products.json    │   │  pricePosition, diff          │   │  3 actions     │
 └──────────────────────────┘   │ brief.ts                      │   └───────┬────────┘
              │                 │  buildFacts (numbers + links) │◀── ground() rejects
              ▼                 └───────────────────────────────┘    bad drafts
     data/cache/ (every call)   data/snapshots/<time>.json
```

## Stages

| Stage | Entry | Olostep call | Output |
|---|---|---|---|
| Onboard | `npm run scout` | Scrape with `llm_extract` on the brand URL (10) | `Profile`: name, categories, audience |
| Rivals | `npm run scout` | Answers with `json_format` (20) | 5 to 8 `Rival`s, `NOT_FOUND` kept as null |
| Catalog | `npm run scan` | Scrape of `<store>/products.json?limit=250&country=PK` (1 each) | `data/snapshots/<ISO time>.json` |
| Compare | `npm run scan` / `brief` | none | price position table, change list |
| Brief | `npm run brief` | none (Groq) | `data/brief.json` |
| Show | `npm run dev` | none | `/` page |

Scout saves the brand and its rivals to `data/stores.json`; the scan reads it. A store with no product feed is marked `feed: false` after one try and skipped afterwards.

## Live run

`POST /api/run` streams NDJSON events (`step`, then `done` with the brief, or `error`). The page's "Run now" button shows them as a trace. Steps: read stores, compare with the previous scan, gather complaints, write actions. With `LIVE_SCAN=1` the first step reads each store's feed (cached per hour, so about 8 credits an hour at most); otherwise it replays the newest snapshot and spends nothing. The run never writes files, so it works on a read-only deploy. One run every 10 seconds at most. `src/lib/run.ts` holds the logic shared with `npm run brief`.

## Modules (`src/lib`)

| File | Role | Touches network |
|---|---|---|
| `olostep.ts` | One SDK client (60 s timeout, 1 retry) and `metered()`, a disk cache keyed by call name and args | yes |
| `calls.ts` | Every Olostep call: `mapSite`, `extractJson`, `answer`, `fetchFeed`. Records documented credit cost | yes |
| `product.ts` | Product schema for `llm_extract`, `parseJson`, `parseProduct`, `isProductUrl`, `SCRAPE_COUNTRY` | no |
| `catalog.ts` | `parseFeed`, `segmentOf`, `summarize`, `pricePosition`, `diff`, `median` | no |
| `rivals.ts` | `parseRivals`: cleans the Answers output (drops self, repeats, `NOT_FOUND`) | no |
| `scout.ts` | `onboard`, `findRivals` | yes |
| `brief.ts` | `buildFacts` (all figures and source links), `ground` (validates model drafts), `Brief` type | no |
| `advise.ts` | Groq call with structured output, up to two attempts | yes (Groq) |

Pure modules have unit tests next to them (`*.test.ts`). Modules that import the Olostep client can't be imported by tests, because the SDK throws without a key.

## Why the catalog uses the product feed

The plan was Map, then Batch with `llm_extract` per product. Measured: 10 credits and 6 to 26 seconds per product page. A scan of 8 stores at 30 products each would cost about 2,400 credits, against roughly 350 available. All eight target rivals run Shopify, which publishes `/products.json`: 250 products with price, compare-at price and stock for one plain scrape. Scrape through Olostep, not a direct fetch: the stores rate-limit direct requests from a single machine.

## How the brief stays honest

1. `buildFacts` computes every figure in code: price gaps, sale share, sell-outs, changes since the last scan. Each fact carries links to real products (the item nearest the median, the deepest discounts, the items that changed).
2. The model receives only numbered fact text. Scraped titles stay out of fact text, which keeps a hostile product title from acting as an instruction.
3. The model returns drafts: title, why, fact ids.
4. `ground` keeps a draft only if every cited id exists and every number in its text appears in the cited facts. Inline `(f5)` references are stripped first.
5. If fewer than three drafts survive, `advise` asks once more and keeps the better result.

This stops invented numbers. It does not judge whether advice is sensible, so a person should read the brief before it's shown.

## Data files

| Path | In git | Contents |
|---|---|---|
| `data/snapshots/*.json` | yes | `{ takenAt, stores: Store[] }`, about 200 KB each |
| `data/brief.json` | yes | the `Brief` the page renders |
| `data/cache/*.json` | no | raw cached Olostep results |
| `data/stores.json` | yes | the watch list from scout, with `feed` flags |
| `data/pains.json` | yes | complaint themes from the radar |
| `data/gate-report.json` | no | gate output |

The page is statically rendered at build time from `data/brief.json`, so a deploy needs no API keys. Rebuild after writing a new brief.
