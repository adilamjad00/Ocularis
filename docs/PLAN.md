# Ocularis: locked plan

> Locked on 12 Dec. Since then the catalog moved to Shopify product feeds and a full scan measures 8 credits, not 350 to 450. See [PROGRESS.md](PROGRESS.md) for what changed and [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) for what is left.

One line: Ocularis is an AI agent that watches a Pakistani retail brand's market overnight from live web data, powered by Olostep, and sends a morning brief with three actions.

Hackathon: Olostep Agents at Work. Submit by Sun Dec 13, 10:00 PKT. Freeze code 08:30. Post and submit by 09:30.

## Scope (locked)

Vertical: Pakistani fashion and retail. Generalise in the pitch only.

Ship three lenses at full depth:

1. Rivals: price and catalog watch.
2. Customers: pain radar from reviews and forums.
3. Morning brief: ranked top 3 actions, source link on every line, credits shown.

Show as "next" cards only: Leads, Brand mentions.

## Pipeline

1. Onboard: Map + Scrape(llm_extract) on the user's URL builds the business profile.
2. Rivals: Answers (json_format) finds 5 to 8 rivals with URLs. NOT_FOUND stays NOT_FOUND.
3. Catalog: Map per rival, Batch + Scrape(llm_extract) pull name, price, sale price, stock.
4. Match and diff: plain code matches products and computes price position and changes.
5. Pain radar: Search for complaints, Scrape top posts, LLM groups into themes with counts and links.
6. Brief: ranked actions with source links, credits and seconds per section.
7. Always on: Monitors watch rival sale pages. Webhook triggers a diff.

## Credit model (measure it, do not guess)

Estimate per full scan: 350 to 450 credits. Replace with measured numbers from real runs.
Pricing story: full scan weekly, Monitors diff daily. Target 2,000 to 3,000 credits a month per customer.

## Rules

- Cache every Olostep response (src/lib/olostep.ts metered()).
- Agent gets only the tools it needs. No crawl in the live loop. stopWhen 5 to 8 steps.
- Timeout 60s, one retry. Honor Retry-After on 429.
- No keys in git. .env.example lists OLOSTEP_API_KEY and the model key.
- Ship a live URL, a cached showcase run, a backup video.

## First hour gate (Sat 11:00)

Test scrape + llm_extract on 3 Pakistani brand sites and one complaint search.
If fashion sites block or return junk, switch vertical to electronics. Same pipeline.

## Build order

1. first-call script, confirm key, real response shapes
2. Onboarding + rival discovery
3. Catalog extract + price table
4. Morning brief page
5. Pain radar
6. Streaming trace + credits counter + CSV
7. Monitors + webhook diff
8. Deploy, README, demo video, posts
