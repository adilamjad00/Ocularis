# Progress: what's left

Last updated: Sat 12 Dec 2026, 23:30 PKT. Deadline Sun 13 Dec, 10:00 PKT. Live: https://ocularis123.vercel.app

Only open work is listed here. Finished work is in git history and [ARCHITECTURE.md](ARCHITECTURE.md). Everything planned is built; what remains is shipping, and most of it is the owner's to do.

## Credits

About **72 left** by our count (check the Olostep dashboard). Trial only, no top-ups.

| Keep back                                                 | Credits |
| --------------------------------------------------------- | ------- |
| Sunday morning scans (Limelight 10, ColourPop 7, TALA 7)  | 24      |
| Retries and surprises                                     | ~30     |

Rules: no `llm_extract` in loops, no Olostep calls from the public site, and fetch a store's page or `/meta.json` directly (free) before spending credits on it.

## Tonight

- [ ] Commit and push this branch, then merge it to `main` so Vercel deploys it (`/try`, the demo film, Khaadi and Sapphire)
- [ ] Point git at the renamed repo: `git remote set-url origin https://github.com/adilamjad00/Ocularis.git`
- [ ] After the deploy, check `/try` and the home page film on the live site
- [ ] Check whether the submission form can be edited after submitting; if yes, submit tonight

## Sunday morning

- [ ] 06:30: `npm run scan`, then `npm run brief` (~10 credits). Optionally the same with `-- colourpop` and `-- wearetala` (~7 each). Read the actions; commit and push
- [ ] Check the new brief on the live site
- [ ] Refresh the figures in LinkedIn and X post 2 from that brief (see [SUBMISSION.md](SUBMISSION.md))
- [ ] 08:30 code freeze
- [ ] 09:00 to 09:30: post on LinkedIn and X with `brag-output/ocularis.mp4`, tag @olostep, then paste both links into the submission form
- [ ] Reply to comments in the first hour; 30% of the score is reach over two to three days

## Optional

- [ ] Send yourself the brief email: add `RESEND_API_KEY` and `EMAIL_FROM` (a sender on a domain verified at Resend) to `.env`, then `npm run email -- limelight you@example.com`. Preview without a key: `npm run email`.
- [ ] For an inline video in the GitHub README, edit it on github.com, drag `ocularis.mp4` into the editor and paste the link it gives under "See it in two minutes".

## Skip for this hackathon

- **Olostep Monitors and webhook diff.** Credit cost undocumented; the scan already diffs snapshots.
- **More store platforms** (Ulta, Make Up For Ever). Only Commerce Cloud category pages are read; each new platform needs its own parser.
- **More complaint searches.** ~20 credits each for evidence we already have.
- **A fourth brand.** Credits are needed for the morning scans.

## Known limits (say them, don't fix them now)

- Feeds and category pages return each store's newest 250 products, so figures describe new listings.
- Khaadi and Sapphire pages show prices but not stock: their sold-out count reads "not shown". Khaadi is read from its ready-to-wear page only.
- Premium rivals pull the median up, so price gaps look large.
- Limelight segments are fashion title rules; other brands use model-built segments, which can mix unlike products (single eyeshadows and palettes).
- Olostep Answers can suggest retailers instead of brand rivals; the owner corrects the list with `--add` and `--drop`. TALA's rivals came from Olostep's search for Gymshark, whose UK store blocks reads.
- Complaint evidence is thin: a few pages per brand. Present counts as "what we found".
- The grounding check verifies numbers, not comparisons: an Ask answer once called Khaadi "the highest-priced" rival on kurtas when two rivals were higher.
- Price history has four points for Limelight, all on 12 Dec, and one for the others until the morning scans.
- Brief wording and complaint counts vary a little between runs.
