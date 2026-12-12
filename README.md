# Nazar

**Your market, watched overnight.** Nazar watches a Pakistani fashion brand's rivals from live web data, powered by [Olostep](https://www.olostep.com), and writes a morning brief with three ranked actions. Every action links to the products behind it.

Built for the Olostep "Agents at Work" hackathon (submission Sun 13 Dec 2026, 10:00 PKT).

**Live: https://nazar-olostep.vercel.app** (press "Run now" to watch it work; the public site replays the saved scan and spends no credits)

## What it does

1. **Finds the rivals.** Reads the brand's own site, then asks Olostep Answers for 5 to 8 Pakistani competitors with their store URLs.
2. **Reads every catalog.** Pulls each store's newest 250 products with price, sale price and stock, for about 1 Olostep credit per store.
3. **Compares prices.** Median in-stock price per segment (kurta, 2-piece, 3-piece unstitched and so on), the brand against its rivals.
4. **Spots changes.** Compares with the previous scan: price cuts and rises, new products, sell-outs, restocks.
5. **Hears the customers.** Olostep Search finds public reviews and posts about the brand and its top rivals. A model sorts each comment into fixed complaint categories; code counts them and keeps the quotes and links.
6. **Writes the brief.** A model picks and words three actions from computed facts. An action is dropped if it cites a missing fact or uses a number its facts don't contain.

The demo brand is Limelight, watched against Beechtree, Sana Safinaz, Generation, Maria.B, Nishat Linen, Cross Stitch and Edenrobe.

## Measured, not estimated

| | Figure |
|---|---|
| Full scan, 8 stores, about 2,000 products | 8 Olostep credits |
| Brief from a scan | 2.5 to 7 seconds on Groq |
| Rival discovery (Answers) | 20 credits, about 17 seconds |
| Complaint radar, 3 searches with 5 pages each | 62 credits (reported by Search) |
| Single product page via AI extraction | 10 credits, 6 to 26 seconds (not used in the scan) |

Credit figures are Olostep's documented prices: only Search reports what it used. Times and counts come from real runs on 12 Dec 2026.

## Run it

Needs Node 22 or newer, an Olostep API key and a Groq API key.

```powershell
Copy-Item .env.example .env   # then fill in the keys
npm install
npm run scan                  # snapshot all stores, about 8 credits
npm run radar                 # complaint themes, about 60 credits the first time
npm run brief                 # write data/brief.json
npm run dev                   # open http://localhost:3000 and press "Run now"
```

Run `npm run scan` again after a few hours and `npm run brief` will report what changed. It compares with the newest snapshot at least 6 hours older.

### Commands

| Command | What it does | Olostep credits |
|---|---|---|
| `npm run scout -- <url>` | Brand profile and rival list, saved to `data/stores.json` | ~30 |
| `npm run scan [-- <own> <rival> ...]` | Snapshot the stores in `data/stores.json` (or the URLs given), print price table and changes | 1 per store |
| `npm run radar` | Complaint themes for the brand and top 3 rivals to `data/pains.json` | ~60, then 0 from cache |
| `npm run brief` | Facts plus model-written actions to `data/brief.json` | 0 |
| `npm run gate [-- <url> ...]` | First-hour feasibility check: product reads and a complaint search | 45 to 110 |
| `npm test` | Unit tests, no keys needed | 0 |
| `npm run typecheck`, `npm run build` | Type and build checks | 0 |

Every Olostep response is cached in `data/cache/`, so repeating a command costs nothing. Catalog reads are cached per hour.

### Environment

| Variable | Purpose |
|---|---|
| `OLOSTEP_API_KEY` | Olostep API |
| `AI_MODEL` | Groq model id, e.g. `openai/gpt-oss-120b` |
| `AI_PROVIDER_KEY` | Groq API key |
| `LIVE_SCAN` | `1` lets "Run now" read the stores live (about 8 credits an hour). Leave unset on a public site: the run then replays the saved scan and spends no credits |

### On the page

- **Run now** streams each step (read stores, compare, gather complaints, write actions) with its seconds and credits, then shows fresh actions.
- **Download CSV** under the price table exports price position by segment with each rival's median.

## Limits worth knowing

- Each store's feed returns only its **newest 250 products**, so figures describe new listings, not the whole catalog.
- Some rivals are premium labels, so a large price gap is not automatically a problem.
- The catalog reader needs a **Shopify** store. Khaadi and Sapphire aren't Shopify, so they aren't in the price table yet.
- Segments come from product titles by simple rules. Anything unmatched goes to "other" and is left out.
- The complaint radar reads only what 3 searches return: a handful of pages. Counts show what was found, not how common a problem is.
- Groq's free tier allows 8,000 tokens a minute, so labelling runs in batches and may pause to wait.
- The model's wording changes every run. The grounding check stops invented figures, not weak advice.

## Docs

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how the pipeline and modules fit together
- [docs/PROGRESS.md](docs/PROGRESS.md): open work only: submission checklist, credits, next-level ideas
- [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md): what's left until submission, step by step
- [docs/DEMO.md](docs/DEMO.md): morning runbook and demo script
- [docs/SUBMISSION.md](docs/SUBMISSION.md): form text and launch posts
- [docs/PLAN.md](docs/PLAN.md): the original locked plan
- [CLAUDE.md](CLAUDE.md): working notes for coding agents

## Stack

Next.js 16, React 19, Tailwind 4, TypeScript, Zod, the Olostep SDK and the Vercel AI SDK with Groq.
