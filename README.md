<div align="center">

<img src="src/app/icon.svg" width="72" height="72" alt="Ocularis">

# Ocularis

### Your market, watched overnight.

An AI agent that reads your rivals' stores and your customers' complaints through [Olostep](https://www.olostep.com),<br>
then hands your team **three ranked actions every morning**, with every figure linked to its source.

[**Live demo**](https://ocularis123.vercel.app) · [**Watch the 2-minute film**](https://ocularis123.vercel.app/#demo) · [**Try it on your store**](https://ocularis123.vercel.app/try) · [Docs](https://ocularis123.vercel.app/docs) · [Case study](https://ocularis123.vercel.app/hackathon)

[![Live](https://img.shields.io/badge/live-ocularis123.vercel.app-2463eb?style=flat-square)](https://ocularis123.vercel.app)
[![Built on Olostep](https://img.shields.io/badge/built%20on-Olostep-111114?style=flat-square)](https://www.olostep.com)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-111114?style=flat-square&logo=nextdotjs)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?style=flat-square&logo=typescript&logoColor=white)](tsconfig.json)
[![Tests](https://img.shields.io/badge/tests-38%20passing-16a34a?style=flat-square)](src/lib)
[![License: MIT](https://img.shields.io/badge/license-MIT-55555f?style=flat-square)](LICENSE)

<br>

<img src="docs/images/product.png" alt="Ocularis: the Limelight morning brief, with Ask Ocularis answering which rival is cheapest on kurtas" width="100%">

</div>

<br>

## The problem

Every night your rivals change their prices, run sales and sell out. Your customers complain on review sites and social media. By the time anyone on the team has read it all, the season has moved on.

Dashboards don't fix this: they hand you forty charts and leave you to find the story. **Ocularis writes the story, ranks it and shows its receipts.**

## See it in two minutes

<div align="center">

[![Watch the Ocularis demo](docs/images/video-thumbnail.png)](https://ocularis123.vercel.app/#demo)

<sub>The morning brief, its receipts, the agent answering a follow-up, and a live run on a store it had never seen.</sub>

</div>

## What you get every morning

<table>
<tr>
<td width="50%" valign="top">

**Three things to do today, ranked.**<br>
Not forty charts. Each action rests on numbered facts that code computed from the stores' own feeds.

</td>
<td width="50%" valign="top">

**Receipts for every claim.**<br>
Open any action to see its facts, and every fact links to the real products or reviews behind it.

</td>
</tr>
<tr>
<td><img src="docs/images/mac/brief.jpg" alt="The Limelight morning brief with three ranked actions"></td>
<td><img src="docs/images/mac/receipts.jpg" alt="An action opened to show its facts and the product pages behind them"></td>
</tr>
<tr>
<td width="50%" valign="top">

**Where you stand on price.**<br>
Median in-stock price per segment, you against every rival, exportable as CSV.

</td>
<td width="50%" valign="top">

**How it moved.**<br>
Your median against your rivals', per segment, scan by scan.

</td>
</tr>
<tr>
<td><img src="docs/images/mac/prices.jpg" alt="Price position table: Limelight against rival medians by segment"></td>
<td><img src="docs/images/mac/history.jpg" alt="Price history small multiples per segment"></td>
</tr>
<tr>
<td width="50%" valign="top">

**What customers complain about.**<br>
Public reviews sorted into fixed categories, counted by code, each one quoted with its link.

</td>
<td width="50%" valign="top">

**Ask it anything about your market.**<br>
A tool-using agent picks its own tools, shows every step, and answers only with figures a tool returned. 0 credits.

</td>
</tr>
<tr>
<td><img src="docs/images/mac/complaints.jpg" alt="Complaint categories with quoted reviews and their sources"></td>
<td><img src="docs/images/mac/ask.jpg" alt="Ask Ocularis answering: Maria.B is the cheapest rival on kurtas, at 995 PKR"></td>
</tr>
</table>

## Works on any store, live

Paste a Shopify store and your own Olostep key. Ocularis learns what you sell, finds your rivals, reads every catalogue and writes your first brief while you watch: about 40 credits, billed to your key. Keys are held for that one request and never stored. No key? Read today's briefs instead.

<table>
<tr>
<td width="50%"><img src="docs/images/mac/try.jpg" alt="The Try it on your store form"></td>
<td width="50%"><img src="docs/images/mac/try-result.jpg" alt="A first brief written live for TALA, a UK activewear brand"></td>
</tr>
</table>

## How it works

A model is good at choosing and wording, and bad at arithmetic. So Ocularis splits the job.

|        | Step        | Who does it | What happens                                                                                                                       |
| ------ | ----------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **01** | **Read**    | Olostep     | Reads each store's own product feed (price, sale price, stock), finds rivals with Answers, and finds public complaints with Search |
| **02** | **Compute** | Plain code  | Medians by segment, sale depth, sell-outs and what changed overnight. Every figure becomes a numbered fact with links              |
| **03** | **Advise**  | The model   | Reads only those facts and picks the three that matter, worded as actions a merchandiser can take today                            |
| **04** | **Check**   | Plain code  | Any action citing a missing fact, or a number its facts don't contain, is thrown out before you see it                             |

**No receipt, no advice.**

```mermaid
flowchart LR
  subgraph Olostep
    A[Answers<br/>find rivals]
    S[Scrape<br/>products.json feeds]
    Q[Search<br/>public complaints]
  end
  subgraph Code
    C[catalog.ts<br/>segments · medians · diff]
    F[brief.ts<br/>numbered facts + links]
    G[ground&#40;&#41;<br/>reject unbacked numbers]
  end
  M[Groq model<br/>choose + word 3 actions]
  A --> S --> C --> F --> M --> G --> B[(brief.json)] --> P[Morning brief]
  Q --> F
  B --> K[Ask Ocularis<br/>5 read-only tools]
```

More in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## How Ocularis uses Olostep

Olostep is the agent's eyes: every fact in a brief starts as an Olostep call.

| Endpoint                      | What Ocularis uses it for                                                                                              | Cost, measured           |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| **Answers** (`json_format`)   | Finds a brand's 5 to 8 real competitors in its market, with store URLs and sources                                     | 20 credits               |
| **Scrape** (`llm_extract`)    | Reads a new brand's own site into a profile: name, country, currency, category                                         | 10 credits               |
| **Scrape** (text)             | Reads each store's `/products.json` feed: newest 250 products with price, sale price and stock, in the brand's country | **1 credit per store**   |
| **Scrape** (html)             | Reads one category page for stores that aren't on Shopify (Khaadi, Sapphire): 250 product tiles with name and price    | **1 credit per store**   |
| **Search** (`scrape_options`) | Finds public reviews and posts about the brand and its rivals, with page text                                          | 18 to 25 credits a query |
| **Map**                       | Found product pages during the first-hour feasibility check                                                            | 1 credit                 |

Two choices made the economics work:

- **Measure before you build.** The first design read every product page with `llm_extract`: about 2,400 credits a scan. Reading each store's own product feed does the same job for **8**.
- **Cache every call.** Every Olostep response goes through one `metered()` wrapper ([`src/lib/olostep.ts`](src/lib/olostep.ts)) that caches it on disk and records its cost, so reruns and the public demo spend nothing.

Two gotchas we hit, for anyone building on Olostep: there's no `PK` country, so we scrape from `SG` to get rupee prices from stores that price by location, and Shopify feeds need `&country=PK` in the URL, or some stores add about 15% for foreign visitors.

## Measured, not estimated

|                                                   | Figure                                                 |
| ------------------------------------------------- | ------------------------------------------------------ |
| Full scan: 10 stores, 2,499 products              | **10 Olostep credits**                                 |
| The first design (AI extraction per product page) | 10 credits a product, ~3,000 a scan: measured, dropped |
| Brief from a scan                                 | 2.5 to 7 seconds on Groq                               |
| Rival discovery (Answers)                         | 20 credits, about 17 seconds                           |
| A new brand in a new country and category         | about 54 to 60 credits                                 |
| "Ask Ocularis" answer                             | 1 to 3 seconds, **0 Olostep credits**                  |
| Running one brand daily                           | ~500 credits a month, inside Olostep's $8 Starter plan |

Credit figures are Olostep's documented prices (only Search reports what it used). Times and counts come from real runs on 12 Dec 2026.

## Live in three markets

| Brand                                                       | Market                            | Watched against                                                                                                       |
| ----------------------------------------------------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| [Limelight](https://ocularis123.vercel.app/brief/limelight) | Fashion · Pakistan · PKR          | Beechtree, Sana Safinaz, Generation, Maria.B, Nishat Linen, Cross Stitch, Edenrobe                                    |
| [ColourPop](https://ocularis123.vercel.app/brief/colourpop) | Makeup · United States · USD      | Shop Miss A (found by Olostep), Kylie Cosmetics, Fenty Beauty, Rare Beauty, e.l.f. Cosmetics, Morphe (added by owner) |
| [TALA](https://ocularis123.vercel.app/brief/wearetala)      | Activewear · United Kingdom · GBP | Alphalete, Gym King, Ryderwear, BAM Clothing (found by Olostep), Adanola, AYBL (added by owner)                       |

## Built to be trusted

- **Numbers come from code, never the model.** The model only chooses, words and labels.
- **Every model response is validated** with Zod, then grounded against its facts before it's shown.
- **Scraped text is never an instruction.** Product titles appear only as link labels; review snippets are sorted into fixed categories and checked again in code.
- **The agent is read-only and capped.** Five tools over saved data, at most 6 steps, and a figure no tool returned triggers a retry and a visible warning.
- **The public site can't spend our credits,** and visitors' keys are never stored, logged or echoed.

Details and how to report a vulnerability: [SECURITY.md](SECURITY.md).

## Quick start

You need Node 22 or newer. The demo briefs are committed, so the app runs with **no keys at all**:

```powershell
git clone https://github.com/adilamjad00/Ocularis.git
cd Ocularis
npm install
npm run dev          # http://localhost:3000
```

To read live stores, add an Olostep key and a Groq key:

```powershell
Copy-Item .env.example .env   # then fill in the keys
npm run scan                  # snapshot Limelight and its rivals, about 10 credits
npm run radar                 # complaint themes, about 60 credits the first time
npm run brief                 # write data/brands/limelight/brief.json
```

Add any brand, anywhere (country and currency codes, then `types` so a model builds the segments):

```powershell
npm run scout -- https://colourpop.com US USD types --add https://kyliecosmetics.com --drop ulta
npm run scan -- colourpop
npm run radar -- colourpop 1   # one search, about 20 credits
npm run brief -- colourpop
```

<details>
<summary><b>All commands</b></summary>

| Command                                                                                         | What it does                                                          | Olostep credits                   |
| ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------- |
| `npm run scout -- <url> [COUNTRY] [CURRENCY] [titles\|types] [--add <url>...] [--drop <id>...]` | Brand profile and rival list, saved to `data/brands/<id>/`            | ~30                               |
| `npm run scan [-- <brand>]`                                                                     | Snapshot the brand's stores, print the price table and changes        | 1 per store                       |
| `npm run radar [-- <brand> [1\|3]]`                                                             | Complaint themes for the brand (and its top 3 rivals with 3 searches) | ~20 per search, then 0 from cache |
| `npm run brief [-- <brand>]`                                                                    | Facts plus model-written actions to the brand's `brief.json`          | 0                                 |
| `npm run try -- <url> <CC>`                                                                     | A visitor's "Try it on your store" run from the CLI                   | about 40                          |
| `npm run email -- <brand> [to]`                                                                 | The brief as an email, sent through Resend when keyed                 | 0                                 |
| `npm run gate [-- <url> ...]`                                                                   | First-hour feasibility check: product reads and a complaint search    | 45 to 110                         |
| `npm test`                                                                                      | Unit tests, no keys needed                                            | 0                                 |
| `npm run typecheck`, `npm run build`                                                            | Type and build checks                                                 | 0                                 |

Run `npm run scan` again after a few hours and `npm run brief` reports what changed: it compares with the newest snapshot at least 6 hours older. Each brand lives in `data/brands/<id>/`: `brand.json`, `stores.json`, `segments.json`, `snapshots/`, `pains.json` and `brief.json`.

</details>

<details>
<summary><b>Environment variables</b></summary>

| Variable                       | Purpose                                                                                                                                                    |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `OLOSTEP_API_KEY`              | Olostep API                                                                                                                                                |
| `AI_MODEL`                     | Groq model id, e.g. `openai/gpt-oss-120b`                                                                                                                  |
| `AI_FALLBACK_MODEL`            | Used when `AI_MODEL` hits its daily token cap, e.g. `openai/gpt-oss-20b`                                                                                   |
| `AI_PROVIDER_KEY`              | Groq API key                                                                                                                                               |
| `LIVE_SCAN`                    | `1` lets "Run now" read the stores live (about 10 credits an hour). Leave unset on a public site: the run then replays the saved scan and spends no credits |
| `TRY_CACHE`                    | Local only: `1` lets "Try it on your store" reuse the disk cache while testing                                                                             |
| `RESEND_API_KEY`, `EMAIL_FROM` | Optional: send the brief by email                                                                                                                          |

</details>

## Limits worth knowing

- Each store's feed returns its **newest 250 products**, so figures describe new listings, not the whole catalogue.
- Stores on **Shopify** give price, sale price and stock. Khaadi and Sapphire are read from a category page, which shows prices but not stock, so their sold-out count reads "not shown". Other platforms (Ulta, Make Up For Ever) aren't read yet.
- Some rivals are premium labels, so a large price gap isn't automatically a problem.
- Olostep Answers can return retailers rather than brand rivals, so the owner can edit the list.
- The complaint radar reads a handful of pages per brand: counts show what was found, not how common a problem is.
- The model's wording changes every run. The grounding check stops invented figures, not weak advice.

## What's next

- **More store platforms** read the same way as Khaadi and Sapphire: one category page, 1 credit, for rivals like Ulta
- **Scheduled scans and email delivery** for every watched brand, not just the demo three
- **Wholesale leads and brand mentions** from the same overnight read
- **Alerts** when a rival cuts prices past a threshold or sells out a segment

## Docs

|                                         |                                                                            |
| --------------------------------------- | -------------------------------------------------------------------------- |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | How the pipeline, agent and modules fit together                           |
| [DEMO.md](docs/DEMO.md)                 | Morning runbook and demo script                                            |
| [SUBMISSION.md](docs/SUBMISSION.md)     | Hackathon form text and launch posts                                       |
| [CONTRIBUTING.md](CONTRIBUTING.md)      | Set-up, the rules that protect credits and users, and how to send a change |
| [SECURITY.md](SECURITY.md)              | The security model and how to report a vulnerability                       |
| [CLAUDE.md](CLAUDE.md)                  | Working notes for coding agents                                            |

## Built with

[Olostep](https://www.olostep.com) (Answers, Scrape, Search, Map) · [Next.js 16](https://nextjs.org) · React 19 · Tailwind CSS 4 · TypeScript · [Zod](https://zod.dev) · [Vercel AI SDK](https://ai-sdk.dev) · [Groq](https://groq.com) · [Vercel](https://vercel.com)

Built for the Olostep **Agents at Work** hackathon, December 2026. Formerly _Ocularis_, after the blue glass eye that keeps watch; _Ocularis_ is Latin for "of the eyes".

## License

[MIT](LICENSE). Demo music in the film: "Happy Beats / Business Moves Vol. 1" by Sascha Ende, [ende.app](https://ende.app) (CC BY 4.0).
