# Progress: what's left

Last updated: Sat 12 Dec 2026, night PKT. Deadline Sun 13 Dec, 10:00 PKT.

Only open work is listed here. Finished work is in git history and [ARCHITECTURE.md](ARCHITECTURE.md). Live: https://nazar-olostep.vercel.app

Legend: `[ ]` not done · `[~]` partly done (see note).

All planned features are built: small checks, Tier 1 and Tier 2. What remains is shipping.

## Credits

About **117 left** by our count (check the dashboard). Olostep trial only, no top-ups.

| Since the last count (176) | Credits |
|---|---|
| Gymshark/TALA onboarding: profile and rival search | ~30 |
| UK scan: 7 rival feeds, plus Gymshark timeouts and its US feed | ~8 to 12 |
| TALA complaint search (reported) | 19 |

| Keep back | Credits |
|---|---|
| Sunday morning scans (Limelight 8, ColourPop 7, TALA 7) | 22 |
| Retries and surprises | ~30 |

Rules: no `llm_extract` in loops, no Olostep calls from the public site, and check a store's feed and `/meta.json` currency with a free direct request before spending credits on it.

## Groq tokens

The free tier caps each model at 200,000 tokens a day, and tonight's testing used up `openai/gpt-oss-120b`. Calls now fall back to `openai/gpt-oss-20b` by themselves.

- [ ] Add `AI_FALLBACK_MODEL=openai/gpt-oss-20b` to Vercel's environment (it is also the default, so this only makes it explicit)
- [ ] Avoid long testing before the demo, so the main model has its allowance back for the morning briefs

## Must do: submission

- [ ] Commit and push tonight's work (third brand, follow-ups, price history, sharing, email, model fallback)
- [ ] Check on the live site: three brands, Ask Ocularis with a follow-up, Run now, CSV, Copy link
- [ ] Check whether the submission form can be edited after submitting
- [ ] Record the backup video (2-minute script in [DEMO.md](DEMO.md)) on the live site
- [ ] Put the video link in [SUBMISSION.md](SUBMISSION.md)
- [ ] Submit tonight if the form allows edits; otherwise keep this version as the fallback
- [ ] Sunday 06:30: `npm run scan`, then `npm run brief` (~8 credits); optionally the same with `-- colourpop` and `-- wearetala` (~7 each, and their price history gets a second point); read the actions; commit and push
- [ ] Check that the overnight changes and price history appear on the live site
- [ ] 08:30 code freeze
- [ ] 09:00 to 09:30: posts and submission form from [SUBMISSION.md](SUBMISSION.md)

## Optional, only if wanted

- [ ] Send yourself the brief email: add `RESEND_API_KEY` and `EMAIL_FROM` (a sender on a domain verified at Resend) to `.env`, then `npm run email -- limelight you@example.com`. A preview without a key: `npm run email`.

## Skip for this hackathon

- **Olostep Monitors and webhook diff.** Credit cost undocumented; the scan already diffs snapshots.
- **Non-Shopify stores (Khaadi, Sapphire, Ulta).** AI extraction costs 10 credits per product.
- **More complaint searches.** ~20 credits each for evidence we already have.
- **A fourth brand.** Credits are needed for the morning scans.

## Known limits (say them, don't fix them now)

- Feeds return each store's newest 250 products, so figures describe new listings.
- Premium rivals pull the median up, so price gaps look large.
- Limelight segments are fashion title rules; other brands use model-built segments, which can mix unlike products (single eyeshadows and palettes).
- Olostep Answers can suggest retailers instead of brand rivals; the owner corrects the list with `--add` and `--drop`. TALA's rivals came from Olostep's search for Gymshark, whose UK store blocks reads.
- Complaint evidence is thin: a few pages per brand. Present counts as "what we found".
- Price history has three points for Limelight over two hours and one for the others until the morning scans.
- The fallback model writes plainer advice than the main one.
- Brief wording and complaint counts vary a little between runs.
