# Submission kit

Copy-paste text for the hackathon form and launch posts. Fill in the video link. Every figure here is measured; see the figures table in the [README](../README.md#measured-not-estimated).

- Live: https://ocularis123.vercel.app
- Code: https://github.com/adilamjad00/Ocularis
- Video: `brag-output/ocularis.mp4` (upload natively to X and LinkedIn; also on the home page at https://ocularis123.vercel.app/#demo)

## Name and tagline

**Ocularis**: your market, watched overnight.

## One line

An AI agent that watches any online brand's rivals and customers from live web data, powered by Olostep, hands the team three ranked actions each morning, and answers their questions by choosing its own tools, every figure linked to its source.

## Problem

Online brands change prices, run sales and sell out daily. Merchandising teams check rival sites by hand, if at all, and customer complaints sit unread on review sites. By the time anyone notices, the season has moved on. We started with Pakistani fashion, where no tool does this, and made it work for any Shopify store in any country, plus rivals on other platforms such as Khaadi and Sapphire: the demo also watches a US makeup brand and a UK activewear brand.

## What it does

1. **Finds the rivals.** Olostep Answers turns the brand's site into a list of 5 to 8 real competitors in its market with store URLs; the owner can add or drop any.
2. **Reads every catalog.** One Olostep scrape per store pulls its newest 250 products with price, sale price and stock: about 2,500 products across 10 stores for 10 credits. Khaadi and Sapphire have no Shopify feed, so one scrape of a category page reads 250 of their products instead.
3. **Compares.** Median price by segment against rivals, sale depth, sell-outs, and what changed since the last scan. For a new category the model proposes the segments from the stores' own product types and code checks them.
4. **Hears the customers.** Olostep Search finds public reviews; the model sorts each comment into fixed complaint categories and code counts them, keeping every quote and link.
5. **Writes the brief.** The model picks and words three actions from computed facts. Any action citing a missing fact or a number its facts don't contain is thrown out.
6. **Answers questions.** "Ask Ocularis" is a tool-using agent: it picks among five read-only tools, up to 6 steps, streams each call, and every figure in its answer must appear in a tool result.
7. **Shows its work.** "Run now" streams each step with seconds and credits; the price table exports to CSV.

## How it uses Olostep

| Endpoint                  | Used for                                          | Cost measured              |
| ------------------------- | ------------------------------------------------- | -------------------------- |
| Answers (`json_format`)   | Rival discovery with store URLs and sources       | 20 credits                 |
| Scrape (`llm_extract`)    | Brand profile from its own site                   | 10 credits                 |
| Scrape (text)             | Each store's product feed, 250 products           | 1 credit per store         |
| Search (`scrape_options`) | Complaint pages with their text                   | 18 to 25 credits per query |
| Map                       | Finding product pages during the feasibility gate | 1 credit                   |

Every response is cached on disk, so reruns are free. Our first design read product pages with `llm_extract` (10 credits each); measuring it showed a scan would cost about 2,400 credits, so we switched to product feeds and category pages and cut that to 1 credit per store.

## What makes it trustworthy

- Numbers come from code, not the model. The model only chooses, words and labels.
- Each action shows the facts it rests on, and each fact links to real products or reviews.
- Scraped text never reaches the model as instructions: product titles stay in link labels, review snippets are labelled from fixed lists and validated again in code.
- The agent's answers are checked the same way: a figure no tool returned triggers a retry and a visible warning.
- The public site can't spend credits: without `LIVE_SCAN=1` a run replays the saved scan, and questions read saved data only.

## Business case

A daily scan costs about 10 credits per brand; weekly complaint checks about 60. That is roughly 550 credits a month per brand, well inside Olostep's $8 Starter plan of 5,000 credits. Adding a brand in a new country and category took about 54 to 60 credits (ColourPop, US makeup; TALA, UK activewear). Next: wholesale leads and brand mentions.

## Built with

Olostep (Answers, Scrape, Search, Map), Next.js 16, React 19, Tailwind 4, TypeScript, Zod, Vercel AI SDK, Groq (`openai/gpt-oss-120b`), Vercel.

## Honest limits

- Feeds return each store's newest 250 products, so figures describe new listings.
- Khaadi and Sapphire are read from a category page, which shows prices but not stock. Other platforms (Ulta) aren't read yet.
- Olostep Answers sometimes returns retailers rather than brand rivals, so the owner can edit the list.
- The complaint radar read a handful of pages per brand; counts show what was found, not how common a problem is.

---

## Posting plan

- **Before posting, refresh the figures** in LinkedIn and X post 2 from that morning's brief (`data/brands/limelight/brief.json`): the sold-out counts change with every scan.

The hackathon scores **30% on reach**: likes, reposts and comments on the demo post over 2 to 3 days. Bought engagement disqualifies, so earn it:

1. **Upload the video natively** on both platforms (`brag-output/ocularis.mp4`), never as a YouTube link. Native video autoplays in the feed.
2. **Tag @olostep** in both posts (required).
3. **Put links in the first comment or reply**, not the post body: both platforms show posts with outside links to fewer people.
4. **Reply to every comment in the first hour.** Early replies count as conversation and push the post further.
5. Post LinkedIn and X within minutes of each other, then send the links to the event WhatsApp group and ask people to comment with a real question, not just like.
6. Paste both post links into the submission form before 10:00.

---

## LinkedIn post

> Attach `ocularis.mp4` as a native video. Tag **Olostep** and **Dev Weekends** by typing `@` and picking their pages.

Every night, your competitors change their prices, run sales and sell out.

Your customers complain about you in public.

And nobody on your team has time to read any of it.

So in 24 hours I built Ocularis: an AI agent that reads your market overnight and hands your team three things to do every morning. 👁️

Here's what it did for Limelight, a Pakistani fashion brand, last night:
→ Read about 2,500 products across 10 stores for 10 Olostep credits
→ Found that Beechtree had sold out 62 of its 2-piece suits, while Limelight had only 8 in stock
→ Spotted Limelight discounting 113 new listings by a median 40%, deeper than Beechtree's 30%
→ Counted 5 public complaints about fabric and stitching, each quoted with its link

Then it turned all of that into three ranked actions: fix the stitching customers complain about, push the 2-piece and kurtas rivals have sold out of, and stop discounting deeper than rivals.

The part I'm proudest of: the AI never invents a number.
Code does every calculation. The model only chooses and words the actions. A final check throws out any sentence whose numbers don't match the facts behind it. No receipt, no advice.

What I learned building on @Olostep:
My first design read every product page with AI extraction. I measured it before writing more code: about 2,400 credits a scan. Reading each store's own product feed, or one category page for stores like Khaadi that have none, does the same job for 1 credit a store. Measure before you build.

It works on any Shopify store in any country. The demo also watches a US makeup brand and a UK activewear brand, and you can paste your own store and get a first brief live.

Built at the Agents at Work hackathon by @Olostep with @Dev Weekends at TecHub Pakistan, Lahore.

If you run an online store: what would you want it to watch first, prices, stock or reviews? 👇

#AIagents #ecommerce #buildinpublic #Olostep #hackathon

**First comment (post it yourself right after publishing):**

Try it live, on any of the three brands or your own store: https://ocularis123.vercel.app
Code (MIT): https://github.com/adilamjad00/Ocularis

---

## X post

> Attach `ocularis.mp4` to the first post. Post the rest as replies to it, in order.

**1/ (with the video)**

Every night your competitors change prices, run sales and sell out.

Nobody on your team reads it.

So I built Ocularis: an agent that reads it all overnight and writes your team 3 actions every morning. Every number linked to its source.

Built in 24h on @olostep 👁️

**2/**

Last night it read about 2,500 products across 10 Pakistani fashion stores.

Cost: 10 credits.

It found a rival had sold out 62 of its 2-piece suits while our brand had 8 in stock.

One action: push those 8 now.

**3/**

The rule: the AI never does maths.

Code computes every figure. The model only picks and words the actions. A final check deletes any sentence whose numbers aren't in the facts.

No receipt, no advice.

**4/**

My first design read every product page with AI extraction: ~2,400 credits a scan.

I measured before building more. Each store's own product feed did the same job for 8.

300x cheaper. Measure first.

**5/**

You can ask it follow-ups too. It picks its own tools, shows each step, and answers only with numbers a tool returned.

"Which rival is cheapest on kurtas?"
→ Maria.B, from 995 PKR, with the product links.

0 credits.

**6/**

Works on any Shopify store, any country. Paste yours and get a first brief live:

https://ocularis123.vercel.app

Code, MIT: https://github.com/adilamjad00/Ocularis

Built at Agents at Work by @olostep in Lahore. What should it watch next?
