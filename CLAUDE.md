# CLAUDE.md

Working notes for coding agents on Nazar. Read [README.md](README.md) for what it is and [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) for what's next. Update [docs/PROGRESS.md](docs/PROGRESS.md) when a step lands.

@AGENTS.md

## Commands

```powershell
npm test            # unit tests, no keys needed
npm run typecheck
npm run build
npm run scan        # costs ~1 Olostep credit per store
npm run brief       # Groq call, no Olostep credits
```

Run test, typecheck and build before handing work back. A dev server is usually already running on port 3000; reuse it instead of starting another.

## Hard rules

- **Credits are scarce** (about 255 left on 12 Dec). Every Olostep call goes through `metered()` in `src/lib/olostep.ts` so it's cached on disk. Never use `llm_extract` (10 credits a page) in a loop; prefer a store's `/products.json` feed (1 credit for 250 products).
- **Model output is untrusted.** Parse it with Zod (`parseJson`, `parseProduct`, `parseRivals`) and ground it (`ground()` in `src/lib/brief.ts`) before showing it. Scraped text, such as product titles, goes only into link labels, never into prompts as instructions or into fact text.
- **The public site must never spend credits.** `/api/run` calls Olostep only when `LIVE_SCAN=1`; keep it unset on deploys, and import `calls.ts` there only dynamically.
- **No keys in git.** Keys live in `.env` (ignored). `.env.example` lists names only.
- **Cache plain data only.** SDK result objects hold the client and its API key; copy the fields you need before returning them from `metered()`.
- Tests must not import `src/lib/olostep.ts` (directly or through `calls.ts`, `scout.ts`, `advise.ts`): the SDK throws at import without a key. Keep logic in pure modules (`catalog.ts`, `brief.ts`, `rivals.ts`, `product.ts`) and test those.

## Olostep gotchas found the hard way

- `llm_extract.schema` takes **one plain `type` per field**: no `anyOf`, no `["string","null"]`. That's why `PRODUCT_SCHEMA` is hand-written, not `z.toJSONSchema()`.
- There's **no `PK` country**. Scrape with `country: "SG"` (`SCRAPE_COUNTRY`) to get PKR prices from stores that pick currency by location, such as Khaadi.
- Shopify feeds need **`&country=PK`** in the URL, or some stores (Sana Safinaz) add about 15% for foreign visitors.
- Text output **hard-wraps long lines**, putting raw newlines inside JSON strings. `parseFeed` replaces them before parsing.
- Map's first 200 URLs may hold no product pages; ask again with `includeUrls`.
- Answers returns `json_content` as a string; parse it.
- Documented prices: scrape 1, `llm_extract` 10, map 1, search 15, answers 20, batch 1 per URL. Monitors: not documented.

## Groq gotchas

- Free tier: **8,000 tokens per minute**. Keep `maxOutputTokens` small, use `reasoningEffort: "low"` for simple labelling, and allow retries so the SDK waits out the limit.
- Given a long list, the model **silently skips items**. Label in batches of 20 and ask again for missing ids.
- Strict structured output rejects the whole response if one enum value is off. Give every enum an escape value (`other`, `none`) and filter in code.
- The grounding check reads digits and number words from two to twenty.

## Layout

```
scripts/        CLI entry points (scan, radar, brief, scout, gate, first-call)
src/lib/        olostep.ts (client + cache), calls.ts (all Olostep calls),
                catalog.ts (feed parsing, segments, prices, diff),
                brief.ts (facts + grounding), advise.ts (Groq),
                scout.ts / rivals.ts (onboarding + rival discovery), product.ts,
                pains.ts (complaint snippets + themes),
                run.ts (load snapshots, make a brief; shared by script and API), csv.ts
src/app/        page.tsx renders data/brief.json; run-now.tsx is the "Run now" button
src/app/api/    run/ streams a run as NDJSON; prices/ serves the CSV
data/           brief.json, pains.json, stores.json and snapshots/ are committed (the demo reads them);
                cache/ and gate-report.json are ignored
docs/           architecture, progress, plan, demo runbook
```

## Conventions

- ES modules with top-level `await` in scripts (`"type": "module"`).
- Prices are PKR numbers. `price` is what a shopper pays now; `was` is the pre-sale price or null.
- Comments explain why, not what. Match the surrounding style.
- Conventional Commits (`feat:`, `fix:`, `docs:` ...). The owner commits and pushes by hand unless they ask otherwise.
