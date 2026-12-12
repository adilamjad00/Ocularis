# Progress: what's left

Last updated: Sat 12 Dec 2026, evening PKT. Deadline Sun 13 Dec, 10:00 PKT.

Only open work is listed here. Finished work is in git history and [ARCHITECTURE.md](ARCHITECTURE.md). Live: https://nazar-olostep.vercel.app

Legend: `[ ]` not done · `[~]` partly done (see note).

## Strategy

1. **Polish and submit first.** Secure a working submission before building more.
2. **Build new features on a branch.** Vercel gives each branch its own preview URL, so the live demo stays untouched until a feature is proven.
3. **Hard cutoff at 02:00.** What's finished and tested gets merged; the rest is dropped. Sunday morning is only the scan and submitting.

## Credits

About **176 left** by our count (check the dashboard). Olostep trial only, no top-ups.

| Since the last count (246) | Credits |
|---|---|
| ColourPop onboarding: profile and rival search | ~30 |
| ColourPop scan, 8 stores | ~8 |
| ColourPop complaint search (reported) | 24 |
| Limelight scan at 18:27 PKT (not run by the agent; confirm) | ~8 |

| Keep back | Credits |
|---|---|
| Sunday morning scans (Limelight 8, ColourPop 7) | 15 |
| Retries and surprises | ~30 |
| **Free for more features** | **~130** |

Rules: no `llm_extract` in loops, no Olostep calls from the public site, and check for a product feed with a free direct request before spending credits on a new store.

## Must do: submission

- [ ] Commit and push the quote cleanup, refreshed brief, submission kit and live URL
- [ ] Check whether the submission form can be edited after submitting
- [ ] Record the backup video (2-minute script in [DEMO.md](DEMO.md)) on the live site
- [ ] Put the video link in [SUBMISSION.md](SUBMISSION.md)
- [ ] Submit tonight if the form allows edits; otherwise keep this version as the fallback
- [ ] Merge `feat/global-brands` into `main` once its Vercel preview checks out (two brands, Ask Nazar, Run now, CSV)
- [ ] Sunday 06:30: `npm run scan`, then `npm run brief` (~8 credits); optionally the same with `-- colourpop` (~7); read the actions; commit and push
- [ ] Check that the overnight changes appear in the brief and on the live site
- [ ] 08:30 code freeze
- [ ] 09:00 to 09:30: posts and submission form from [SUBMISSION.md](SUBMISSION.md)

## Should do: small checks

- [ ] Try "Run now" once locally with `LIVE_SCAN=1` (feeds cached per hour, ≤ 8 credits)
- [~] Complaint radar evidence is thin (7 pages; rival themes rest on one page each): present counts as "what we found", don't spend more credits on it

## Next level: Tier 1 (what's left)

- [ ] **A second global showcase brand**, only if credits allow. ~55 credits. Check feeds for free first.
- [ ] **Ask Nazar: follow-up questions.** Keep the last answer as context so "and on blush?" works. 0 credits.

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
- Limelight segments are fashion title rules; other brands use model-built segments, which can mix unlike products (single eyeshadows and palettes).
- Olostep Answers can suggest retailers instead of brand rivals; the owner corrects the list with `--add` and `--drop`.
- Brief wording and complaint counts vary a little between runs.
