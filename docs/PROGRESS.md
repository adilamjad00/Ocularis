# Progress: what's left

Last updated: Sat 12 Dec 2026, evening PKT. Deadline Sun 13 Dec, 10:00 PKT.

Only open work is listed here. Finished work is in git history and [ARCHITECTURE.md](ARCHITECTURE.md). Live: https://nazar-olostep.vercel.app

Legend: `[ ]` not done · `[~]` partly done (see note).

## Strategy

1. **Polish and submit first.** Secure a working submission before building more.
2. **Build new features on a branch.** Vercel gives each branch its own preview URL, so the live demo stays untouched until a feature is proven.
3. **Hard cutoff at 02:00.** What's finished and tested gets merged; the rest is dropped. Sunday morning is only the scan and submitting.

## Credits

About **246 left** by our count (check the dashboard). Olostep trial only, no top-ups.

| Keep back | Credits |
|---|---|
| Sunday morning scan | 8 |
| Retries and surprises | ~30 |
| **Free for new features** | **~200** |

Rules: no `llm_extract` in loops, no Olostep calls from the public site, and check for a product feed with a free direct request before spending credits on a new store.

## Must do: submission

- [ ] Commit and push the quote cleanup, refreshed brief, submission kit and live URL
- [ ] Check whether the submission form can be edited after submitting
- [ ] Record the backup video (2-minute script in [DEMO.md](DEMO.md)) on the live site
- [ ] Put the video link in [SUBMISSION.md](SUBMISSION.md)
- [ ] Submit tonight if the form allows edits; otherwise keep this version as the fallback
- [ ] Sunday 06:30: `npm run scan`, then `npm run brief` (~8 credits); read the three actions; commit and push
- [ ] Check that the overnight changes appear in the brief and on the live site
- [ ] 08:30 code freeze
- [ ] 09:00 to 09:30: posts and submission form from [SUBMISSION.md](SUBMISSION.md)

## Should do: small checks

- [ ] Try "Run now" once locally with `LIVE_SCAN=1` (feeds cached per hour, ≤ 8 credits)
- [~] Complaint radar evidence is thin (7 pages; rival themes rest on one page each): present counts as "what we found", don't spend more credits on it

## Next level: Tier 1 (biggest impact for judges, tonight)

Goal: show that Nazar works for any Shopify store in any country, not only Pakistan. Build in this order; each step works on its own.

- [ ] **Currency and country per brand.** Replace the fixed `country=PK` and PKR with values per store in `data/stores.json`. 0 credits.
- [ ] **Segments for any product type.** Have the model group each store's product types and tags into comparable segments, replacing the fashion-only title rules. Works for cosmetics, electronics, furniture. 0 credits (Groq).
- [ ] **One global showcase brand.** A brand from another market (for example the US or UK) with its own rivals, local currency and complaints. Check feeds for free first. ~55 credits (scout 30, scan ~8, one complaint search ~20).
- [ ] **Brand picker on the page.** Switch between Limelight and the showcase brands; each brief is saved, so the public site still spends nothing.
- [ ] **"Ask Nazar".** A chat where the agent answers questions such as "Why is Beechtree cheaper on 2-pieces?" by choosing its own tools over the saved data, showing each step. The clearest "agent at work" moment. 0 credits (reads saved data, not Olostep).
- [ ] **A second global showcase brand**, only if credits allow. ~55 credits.

## Next level: Tier 2 (only if Tier 1 is done before midnight)

- [ ] **Price history chart.** Trend lines per segment across snapshots. 0 credits.
- [ ] **Brief delivered by email each morning.** Makes "watched overnight" real.
- [ ] **Shareable brief link per brand.**

## Skip for this hackathon

- **Olostep Monitors and webhook diff.** Credit cost undocumented; the scan already diffs snapshots.
- **Non-Shopify stores (Khaadi, Sapphire).** AI extraction costs 10 credits per product.
- **More complaint searches for Limelight.** ~60 credits for evidence we already have.
- **Trying other brands without the showcase plan.** Each new brand costs ~40 credits to onboard.

## Known limits (say them, don't fix them now)

- Feeds return each store's newest 250 products, so figures describe new listings.
- Premium rivals pull the median up, so price gaps look large.
- Segments are title rules until the Tier 1 segment work lands.
- Brief wording and complaint counts vary a little between runs.
