# Ocularis

*Formerly Nazar, after the blue glass eye that keeps watch. Ocularis is Latin for "of the eyes".*

**Your market, watched overnight.** Ocularis watches an online brand's rivals and customers from live web data, powered by [Olostep](https://www.olostep.com), and writes a morning brief with three ranked actions. Every action links to the products behind it. Ask it questions and it picks its own tools to answer, showing each step.

It works for any Shopify store in any country. The live demo watches three: **Limelight** (fashion, Pakistan, PKR), **ColourPop** (makeup, United States, USD) and **TALA** (activewear, United Kingdom, GBP).

Built for the Olostep "Agents at Work" hackathon (submission Sun 13 Dec 2026, 10:00 PKT).

**Live: https://nazar-olostep.vercel.app** (a launch page, docs, a case study, and a brief per brand at `/brief/<id>` where you can ask Ocularis a question or press "Run now"; the public site replays the saved scan and spends no credits)

## What it does

1. **Finds the rivals.** Reads the brand's own site, then asks Olostep Answers for 5 to 8 competitors in the brand's market with their store URLs. The owner can add or drop rivals.
2. **Reads every catalog.** Pulls each store's newest 250 products with price, sale price and stock in the brand's country and currency, for about 1 Olostep credit per store.
3. **Compares prices.** Median in-stock price per segment, the brand against its rivals. For a new brand a model proposes the segments (eyeshadow, lipstick, blush...) from the stores' own product types, then sorts every type into them; code checks the names and keeps them between scans.
4. **Spots changes.** Compares with the previous scan: price cuts and rises, new products, sell-outs, restocks.
5. **Hears the customers.** Olostep Search finds public reviews and posts about the brand and its top rivals. A model sorts each comment into fixed complaint categories; code counts them and keeps the quotes and links.
6. **Writes the brief.** A model picks and words three actions from computed facts. An action is dropped if it cites a missing fact or uses a number its facts don't contain.
7. **Answers questions.** "Ask Ocularis" is a tool-using agent: it chooses among five read-only tools (store overview, price gaps, product search, complaints, changes), up to 6 steps, and shows each call. Every figure in its answer must appear in a tool result, or the answer is retried and flagged.

| Demo brand | Market | Watched against |
|---|---|---|
| Limelight | Pakistan, PKR, fashion | Beechtree, Sana Safinaz, Generation, Maria.B, Nishat Linen, Cross Stitch, Edenrobe |
| ColourPop | United States, USD, makeup | Shop Miss A (found by Olostep), Kylie Cosmetics, Fenty Beauty, Rare Beauty, e.l.f. Cosmetics, Morphe (added by owner) |
| TALA | United Kingdom, GBP, activewear | Alphalete, Gym King, Ryderwear, BAM Clothing (found by Olostep as Gymshark's rivals), Adanola, AYBL (added by owner) |

## Measured, not estimated

| | Figure |
|---|---|
| Full scan, 8 stores, about 2,000 products | 8 Olostep credits |
| Brief from a scan | 2.5 to 7 seconds on Groq |
| Rival discovery (Answers) | 20 credits, about 17 seconds |
| Complaint radar, 3 searches with 5 pages each | 62 credits (reported by Search) |
| A new brand in a new country (ColourPop): onboard, rivals, scan, one complaint search | about 54 credits |
| "Ask Ocularis" answer | about 1 to 3 seconds on Groq, 0 Olostep credits |
| Single product page via AI extraction | 10 credits, 6 to 26 seconds (not used in the scan) |

Credit figures are Olostep's documented prices: only Search reports what it used. Times and counts come from real runs on 12 Dec 2026.

## Run it

Needs Node 22 or newer, an Olostep API key and a Groq API key.

```powershell
Copy-Item .env.example .env   # then fill in the keys
npm install
npm run scan                  # snapshot Limelight and its rivals, about 8 credits
npm run radar                 # complaint themes, about 60 credits the first time
npm run brief                 # write data/brands/limelight/brief.json
npm run dev                   # open http://localhost:3000 and press "Run now"
```

Run `npm run scan` again after a few hours and `npm run brief` will report what changed. It compares with the newest snapshot at least 6 hours older.

Add a brand anywhere (country and currency codes, then `types` so a model builds the segments):

```powershell
npm run scout -- https://colourpop.com US USD types --add https://kyliecosmetics.com --drop ulta
npm run scan -- colourpop
npm run radar -- colourpop 1   # one search, about 20 credits
npm run brief -- colourpop
```

Each brand lives in `data/brands/<id>/`: `brand.json`, `stores.json`, `segments.json`, `snapshots/`, `pains.json` and `brief.json`.

### Commands

| Command | What it does | Olostep credits |
|---|---|---|
| `npm run scout -- <url> [COUNTRY] [CURRENCY] [titles\|types] [--add <url>...] [--drop <id>...]` | Brand profile and rival list, saved to `data/brands/<id>/` | ~30 |
| `npm run scan [-- <brand>]` | Snapshot the brand's stores, print price table and changes | 1 per store |
| `npm run radar [-- <brand> [1\|3]]` | Complaint themes for the brand (and its top 3 rivals with 3 searches) | ~20 per search, then 0 from cache |
| `npm run brief [-- <brand>]` | Facts plus model-written actions to the brand's `brief.json` | 0 |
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

- **Brand picker** switches between watched brands, each in its own market and currency.
- **Ask Ocularis** takes a question, streams each tool the agent calls, then the answer with its product links.
- **Run now** streams each step (read stores, compare, gather complaints, write actions) with its seconds and credits, then shows fresh actions.
- **Download CSV** under the price table exports price position by segment with each rival's median.
- **Price history** draws the brand's median against its rivals' per segment across scans (hover for values, or show as a table). It fills in as daily scans add points.
- **Copy link to this brief** shares the brand's page; the link previews with the brand and its first action.

Email the brief: `npm run email -- <brand> [to]` writes `data/email/<brand>.html`, and sends it through Resend when `RESEND_API_KEY` and `EMAIL_FROM` are set. Run it after the morning brief, for example from Windows Task Scheduler.

## Limits worth knowing

- Each store's feed returns only its **newest 250 products**, so figures describe new listings, not the whole catalog.
- Some rivals are premium labels, so a large price gap is not automatically a problem.
- The catalog reader needs a **Shopify** store. Khaadi, Sapphire, Ulta and Make Up For Ever aren't, so they aren't in the price table.
- Limelight's segments come from product titles by fashion rules; other brands' from a model grouping product types. Anything unmatched goes to "other" and is left out. A segment can still mix unlike products, such as single eyeshadows and palettes.
- Olostep Answers can return retailers rather than brand rivals (it suggested Ulta and Bluemercury for ColourPop), so the owner can correct the list.
- The complaint radar reads only what 3 searches return: a handful of pages. Counts show what was found, not how common a problem is.
- Groq's free tier allows 8,000 tokens a minute, so labelling runs in batches and may pause to wait. It also caps each model at 200,000 tokens a day; when `AI_MODEL` hits that, calls switch to `AI_FALLBACK_MODEL` (`openai/gpt-oss-20b`), which writes plainer advice.
- Gymshark could not be a demo brand: its UK store blocks automated reads, and `gymshark.com` is its US store, priced in dollars.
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
