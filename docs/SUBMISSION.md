# Submission kit

Copy-paste text for the hackathon form and launch posts. Fill in the video link. Every figure here is measured; see the figures table in the [README](../README.md#measured-not-estimated).

- Live: https://nazar-olostep.vercel.app
- Code: https://github.com/adilamjad00/Nazar
- Video: `<video link>`

## Name and tagline

**Ocularis**: your market, watched overnight.

## One line

An AI agent that watches any online brand's rivals and customers from live web data, powered by Olostep, hands the team three ranked actions each morning, and answers their questions by choosing its own tools, every figure linked to its source.

## Problem

Online brands change prices, run sales and sell out daily. Merchandising teams check rival sites by hand, if at all, and customer complaints sit unread on review sites. By the time anyone notices, the season has moved on. We started with Pakistani fashion, where no tool does this, and made it work for any Shopify store in any country: the demo also watches a US makeup brand and a UK activewear brand.

## What it does

1. **Finds the rivals.** Olostep Answers turns the brand's site into a list of 5 to 8 real competitors in its market with store URLs; the owner can add or drop any.
2. **Reads every catalog.** One Olostep scrape per store pulls its newest 250 products with price, sale price and stock: about 2,000 products across 8 stores for 8 credits.
3. **Compares.** Median price by segment against rivals, sale depth, sell-outs, and what changed since the last scan. For a new category the model proposes the segments from the stores' own product types and code checks them.
4. **Hears the customers.** Olostep Search finds public reviews; the model sorts each comment into fixed complaint categories and code counts them, keeping every quote and link.
5. **Writes the brief.** The model picks and words three actions from computed facts. Any action citing a missing fact or a number its facts don't contain is thrown out.
6. **Answers questions.** "Ask Ocularis" is a tool-using agent: it picks among five read-only tools, up to 6 steps, streams each call, and every figure in its answer must appear in a tool result.
7. **Shows its work.** "Run now" streams each step with seconds and credits; the price table exports to CSV.

## How it uses Olostep

| Endpoint | Used for | Cost measured |
|---|---|---|
| Answers (`json_format`) | Rival discovery with store URLs and sources | 20 credits |
| Scrape (`llm_extract`) | Brand profile from its own site | 10 credits |
| Scrape (text) | Each store's product feed, 250 products | 1 credit per store |
| Search (`scrape_options`) | Complaint pages with their text | 18 to 25 credits per query |
| Map | Finding product pages during the feasibility gate | 1 credit |

Every response is cached on disk, so reruns are free. Our first design read product pages with `llm_extract` (10 credits each); measuring it showed a scan would cost about 2,400 credits, so we switched to product feeds and cut that to 8.

## What makes it trustworthy

- Numbers come from code, not the model. The model only chooses, words and labels.
- Each action shows the facts it rests on, and each fact links to real products or reviews.
- Scraped text never reaches the model as instructions: product titles stay in link labels, review snippets are labelled from fixed lists and validated again in code.
- The agent's answers are checked the same way: a figure no tool returned triggers a retry and a visible warning.
- The public site can't spend credits: without `LIVE_SCAN=1` a run replays the saved scan, and questions read saved data only.

## Business case

A daily scan costs about 8 credits per brand; weekly complaint checks about 60. That is roughly 500 credits a month per brand, well inside Olostep's $8 Starter plan of 5,000 credits. Adding a brand in a new country and category took about 54 to 60 credits (ColourPop, US makeup; TALA, UK activewear). Next: wholesale leads and brand mentions.

## Built with

Olostep (Answers, Scrape, Search, Map), Next.js 16, React 19, Tailwind 4, TypeScript, Zod, Vercel AI SDK, Groq (`openai/gpt-oss-120b`), Vercel.

## Honest limits

- Feeds return each store's newest 250 products, so figures describe new listings.
- Non-Shopify rivals (Khaadi, Sapphire, Ulta) aren't in the price table yet.
- Olostep Answers sometimes returns retailers rather than brand rivals, so the owner can edit the list.
- The complaint radar read a handful of pages per brand; counts show what was found, not how common a problem is.

---

## LinkedIn post

I built Ocularis for the Olostep "Agents at Work" hackathon: an AI agent that watches a brand's market overnight, writes a morning brief, and answers questions by picking its own tools.

For Limelight, a Pakistani fashion label, it read about 2,000 products across 8 stores for 8 Olostep credits, found customer complaints on public review sites, and turned it all into three actions, each linked to the products and reviews behind it. Then I pointed it at ColourPop, a US makeup brand, and TALA, a UK activewear brand: new countries, currencies and categories, about 55 credits each.

What I learned: measure before you build. My first design used AI extraction per product page and would have cost ~2,400 credits a scan. Reading each store's product feed did the same job for 8.

The model never invents a number: code computes every figure, and any action quoting a figure it can't back up is thrown out.

Live: https://nazar-olostep.vercel.app
Code: https://github.com/adilamjad00/Nazar

#Olostep #AIagents #buildinpublic

## X post

Built Ocularis for Olostep's Agents at Work hackathon: it watches any Shopify brand's rivals and customers overnight, writes 3 actions each morning, and answers questions with its own tools.

Pakistani fashion, US makeup and UK activewear in the demo. 8 stores, ~2,000 products, 8 credits. Every number computed in code and linked to its source.

https://nazar-olostep.vercel.app
