# CLAUDE.md

Working notes for coding agents on Ocularis. Read [README.md](README.md) for what it is and [docs/PROGRESS.md](docs/PROGRESS.md) for what's left. It lists open work only: when a step lands, remove it from there.

@AGENTS.md

## Commands

```powershell
npm test            # unit tests, no keys needed
npm run typecheck
npm run build
npm run scan        # costs ~1 Olostep credit per store
npm run brief       # Groq call, no Olostep credits
npm run try -- <url> <CC>   # a visitor's run from the CLI; TRY_CACHE=1 reuses the cache
```

Run test, typecheck and build before handing work back. A dev server is usually already running on port 3000; reuse it instead of starting another.

## Hard rules

- **Credits are scarce** (about 255 left on 12 Dec). Every Olostep call goes through `metered()` in `src/lib/olostep.ts` so it's cached on disk. Never use `llm_extract` (10 credits a page) in a loop; prefer a store's `/products.json` feed (1 credit for 250 products).
- **Model output is untrusted.** Parse it with Zod (`parseJson`, `parseProduct`, `parseRivals`) and ground it (`ground()` in `src/lib/brief.ts`) before showing it. Scraped text, such as product titles, goes only into link labels, never into prompts as instructions or into fact text.
- **The public site must never spend our credits.** `/api/run` calls Olostep only when `LIVE_SCAN=1`; keep it unset on deploys, and import `calls.ts` there only dynamically. `/api/try` spends only the visitor's own key: it runs inside `withKeys()` (`src/lib/keys.ts`), so `client()` and `groqModel()` pick up their keys. Those keys are never stored, logged or echoed; errors go through `redact()`. Visitor runs skip the disk cache (read-only on Vercel) unless `TRY_CACHE=1`.
- **No keys in git.** Keys live in `.env` (ignored). `.env.example` lists names only.
- **Cache plain data only.** SDK result objects hold the client and its API key; copy the fields you need before returning them from `metered()`.
- Tests must not import `src/lib/olostep.ts` (directly or through `calls.ts`, `scout.ts`, `advise.ts`): the SDK throws at import without a key. Keep logic in pure modules (`catalog.ts`, `brief.ts`, `rivals.ts`, `product.ts`, `ask.ts`) and test those.
- Brand ids from requests and arguments go through `isBrandId()` in `src/lib/brands.ts` before they touch a path.

## Olostep gotchas found the hard way

- `llm_extract.schema` takes **one plain `type` per field**: no `anyOf`, no `["string","null"]`. That's why `PRODUCT_SCHEMA` is hand-written, not `z.toJSONSchema()`.
- There's **no `PK` country**. Scrape with `country: "SG"` (`SCRAPE_COUNTRY`) to get PKR prices from stores that pick currency by location, such as Khaadi.
- Shopify feeds need **`&country=PK`** in the URL, or some stores (Sana Safinaz) add about 15% for foreign visitors.
- Text output **hard-wraps long lines**, putting raw newlines inside JSON strings. `parseFeed` replaces them before parsing.
- Stores without a Shopify feed may still list 250 products on one page. Khaadi and Sapphire (Salesforce Commerce Cloud) do with `?sz=250`: set `listing` in `stores.json` and `parseListing` reads the HTML for 1 credit. Fetch the page directly first (free) to see whether its tiles carry prices.
- Check a store's `/meta.json` (free) for its real currency and country: `gymshark.com` is Gymshark US in USD, and its UK store blocks reads.
- Map's first 200 URLs may hold no product pages; ask again with `includeUrls`.
- Answers returns `json_content` as a string; parse it.
- Documented prices: scrape 1, `llm_extract` 10, map 1, search 15, answers 20, batch 1 per URL. Monitors: not documented.

## Groq gotchas

- Segmenting a new brand: one call proposes the segment names, then every product type is assigned from that list as an enum. Free-form names per batch drifted ("liner" vs "lip liner") and dropped eyeshadow.
- Free tier also caps **200,000 tokens per day per model**. `groqModel()` wraps the model in middleware that sends a call to `AI_FALLBACK_MODEL` on a daily-limit 429. Testing burns this fast: one evening of building used it up.
- Give the agent structure, not flags: the smaller model ignored a `role` field and named the brand as its own rival until the overview returned `ourBrand` and `rivals` apart.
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
                run.ts (load snapshots, make a brief; shared by script and API), csv.ts,
                brands.ts (per-brand folders, ids), ask.ts (agent tools, pure) + agent.ts (tool loop)
src/app/        (site)/ launch, docs, hackathon (case study), about; brief/[brand]/ is the app,
                with brief/ask.tsx (chat), run-now.tsx, price-history.tsx; _components/ shared UI (eye, header)
src/app/api/    run/ streams a run; ask/ streams the agent's tool calls and answer; prices/ serves the CSV;
                try/ runs a visitor's store on their key (lib/try.ts checks input, lib/tryrun.ts runs it)
data/brands/    one folder per brand (brand, stores, segments, snapshots, pains, brief), committed: the demo reads them
data/           cache/ and gate-report.json are ignored
docs/           architecture, progress, plan, demo runbook; images/ holds README screenshots and thumbnails
public/         ocularis.mp4 (the 2-minute film, web copy), its poster and captions; the home page plays it
brag-output/    film sources (build.mjs makes the Hyperframes composition); ignored, renders are large
```

## Conventions

- ES modules with top-level `await` in scripts (`"type": "module"`).
- Prices are PKR numbers. `price` is what a shopper pays now; `was` is the pre-sale price or null.
- Comments explain why, not what. Match the surrounding style.
- Conventional Commits (`feat:`, `fix:`, `docs:` ...). The owner commits and pushes by hand unless they ask otherwise.
