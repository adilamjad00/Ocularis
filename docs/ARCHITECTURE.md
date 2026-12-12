# Architecture

Ocularis is a batch pipeline plus a question-answering agent. Scripts read the web through Olostep and save plain JSON to `data/brands/<id>/`, one folder per brand; a Next.js page renders each brand's brief. A model is used only behind validation: wording the brief's actions, labelling complaints, building segments for a new category, reading a brand profile in onboarding, and answering questions with read-only tools.

```
             Olostep                          plain code                    Groq
 ┌──────────────────────────┐   ┌───────────────────────────────┐   ┌────────────────┐
 │ scout: Scrape+llm_extract│   │                               │   │                │
 │        Answers (rivals)  │   │ catalog.ts                    │   │ advise.ts      │
 │ scan:  Scrape of each    │──▶│  parseFeed → segments, prices │──▶│  picks + words │──▶ brief.json ──▶ page.tsx
 │        /products.json    │   │  pricePosition, diff          │   │  3 actions     │
 └──────────────────────────┘   │ brief.ts                      │   └───────┬────────┘
              │                 │  buildFacts (numbers + links) │◀── ground() rejects
              ▼                 └───────────────────────────────┘    bad drafts
     data/cache/ (every call)   data/brands/<id>/snapshots/<time>.json
```

## Stages

| Stage | Entry | Olostep call | Output |
|---|---|---|---|
| Onboard | `npm run scout` | Scrape with `llm_extract` on the brand URL, from the brand's country (10) | `brand.json`: name, country, currency, market, segment mode |
| Rivals | `npm run scout` | Answers with `json_format` (20) | `stores.json`: 5 to 8 rivals, plus owner `--add`/`--drop` |
| Catalog | `npm run scan -- <id>` | Scrape of `<store>/products.json?limit=250&country=<CC>` (1 each), or of a category page's HTML for a store with a `listing` in `stores.json` (1 each) | `snapshots/<ISO time>.json` |
| Segments | `npm run scan` (type mode, new types only) | none (Groq) | `segments.json`: product type → segment |
| Complaints | `npm run radar -- <id>` | Search with page text (~20 per query) | `pains.json` |
| Compare | `npm run scan` / `brief` | none | price position table, change list |
| Brief | `npm run brief -- <id>` | none (Groq) | `brief.json` |
| Show | `npm run dev` | none | `/?brand=<id>` |

All paths above are inside `data/brands/<id>/`. A store with no product feed is marked `feed: false` after one try and skipped afterwards.

## Segments

Limelight uses fashion rules on product titles (`segmentOf`, mode `titles`). Any other brand uses mode `types`: the model proposes 8 to 12 segment names from the commonest product types, then assigns every type from that list only (an enum with `other`). `cleanSegments` keeps the 10 names covering the most products, and known types keep their segment between scans so prices stay comparable. A product whose type says nothing ("Bundle", a collection name) takes the one segment its title names, if any.

## Ask Ocularis

`POST /api/ask` with `{ brand, question }` (3 to 300 characters) streams NDJSON: one `tool` event per call, then `answer` or `error`. `agent.ts` runs a Groq tool loop, capped at 6 steps, over five read-only tools in `ask.ts`: store overview, price gaps, product search, complaints, and changes. Tools read the saved snapshot and complaints only, never Olostep, and return small objects to stay inside Groq's token limit. `unsupportedNumbers` checks that every figure in the answer appears in a tool result or the question; if not, the agent tries once more and the page flags what it couldn't check. Links shown under an answer are only https URLs that tools returned. One question every 5 seconds per server.

## Price history, sharing and email

`makeBrief` adds `history`: the price position at every saved scan, per segment, so the page can draw the brand's median against its rivals' over time (`price-history.tsx`, small multiples with a hover readout and a table view; colors validated for the dark surface). Each brand's page is `/?brand=<id>`, with its own title and link preview from `generateMetadata`. `npm run email` turns a saved brief into an email (`src/lib/email.ts`, all scraped text escaped, only https links) and sends it through Resend when keyed.

## Model fallback

Groq caps each model's tokens per day. `groqModel()` returns `AI_MODEL` wrapped in middleware: a daily-limit 429 sends the same call to `AI_FALLBACK_MODEL`, and the brief and answers record the model that actually answered. Per-minute limits are left to the SDK's retries. Live runs apply the brand's saved `segments.json` and never call the model for new segments.

## Live run

`POST /api/run?brand=<id>` streams NDJSON events (`step`, then `done` with the brief, or `error`). The page's "Run now" button shows them as a trace. Steps: read stores, compare with the previous scan, gather complaints, write actions. With `LIVE_SCAN=1` the first step reads each store's feed (cached per hour, so about 8 credits an hour at most); otherwise it replays the newest snapshot and spends nothing. The run never writes files, so it works on a read-only deploy. One run every 10 seconds at most. `src/lib/run.ts` holds the logic shared with `npm run brief`.

## Modules (`src/lib`)

| File | Role | Touches network |
|---|---|---|
| `olostep.ts` | One SDK client (60 s timeout, 1 retry) and `metered()`, a disk cache keyed by call name and args | yes |
| `calls.ts` | Every Olostep call: `mapSite`, `extractJson`, `answer`, `fetchFeed`. Records documented credit cost | yes |
| `product.ts` | Product schema for `llm_extract`, `parseJson`, `parseProduct`, `isProductUrl`, `SCRAPE_COUNTRY` | no |
| `brands.ts` | Per-brand folders: `isBrandId`, `loadBrand`, `listBrands`, read and write JSON | no (disk) |
| `catalog.ts` | `parseFeed`, `segmentOf`, `productTypes`, `cleanSegments`, `applySegments`, `summarize`, `pricePosition`, `diff`, `median` | no |
| `rivals.ts` | `parseRivals`: cleans the Answers output (drops self, repeats, `NOT_FOUND`) | no |
| `scout.ts` | `onboard`, `findRivals` | yes |
| `brief.ts` | `buildFacts` (all figures and source links), `ground` (validates model drafts), `Brief` type | no |
| `advise.ts` | Groq calls with structured output: actions, complaint labels, segments | yes (Groq) |
| `ask.ts` | The agent's tools and answer checks, pure | no |
| `agent.ts` | The tool loop behind "Ask Ocularis" | yes (Groq) |

Pure modules have unit tests next to them (`*.test.ts`). Modules that import the Olostep client can't be imported by tests, because the SDK throws without a key.

## Why the catalog uses the product feed

The plan was Map, then Batch with `llm_extract` per product. Measured: 10 credits and 6 to 26 seconds per product page. A scan of 8 stores at 30 products each would cost about 2,400 credits, against roughly 350 available. All eight target rivals run Shopify, which publishes `/products.json`: 250 products with price, compare-at price and stock for one plain scrape. Scrape through Olostep, not a direct fetch: the stores rate-limit direct requests from a single machine.

Khaadi and Sapphire run Salesforce Commerce Cloud, which has no feed. Its category pages take `?sz=250`, so one HTML scrape holds 250 product tiles with name, link and price (`parseListing` in `catalog.ts`). Tiles show no stock, so such a store is saved with `stock: false` and its sold-out count is unknown, never zero; the sold-out fact skips it.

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
| `data/brands/<id>/brand.json` | yes | name, URL, country, currency, market, segment mode |
| `data/brands/<id>/stores.json` | yes | the watch list, with `feed` flags and who added each store |
| `data/brands/<id>/segments.json` | yes | product type → segment (type mode only) |
| `data/brands/<id>/snapshots/*.json` | yes | `{ takenAt, stores: Store[] }`, 200 to 650 KB each |
| `data/brands/<id>/pains.json` | yes | complaint themes from the radar |
| `data/brands/<id>/brief.json` | yes | the `Brief` the page renders |
| `data/cache/*.json` | no | raw cached Olostep results |
| `data/gate-report.json` | no | gate output |

Pages render on request from the saved briefs, so they need no API keys to show: `/` is the launch page, `/docs`, `/hackathon` and `/about` are content pages, and `/brief/<id>` is each brand's brief (old `/?brand=<id>` links redirect there). "Run now" and "Ask Ocularis" need the Groq key.
