# Demo runbook

## Morning before the demo

```powershell
npm run scan     # Limelight, about 10 credits; at least 6 hours after the last scan to show overnight changes
npm run brief    # free; rerun until the three actions read well, then stop
# Optional, about 7 more credits each: npm run scan -- colourpop / -- wearetala, then npm run brief for each
npm test
npm run build
```

Then commit `data/` and push so the deployed page updates. If the scan fails for a rival, the brief still works from the stores that answered.

## Two-minute script

1. **Problem (10 s).** An online brand's team checks rivals' sites by hand, if at all. Prices and sales change overnight.
2. **The brief (30 s).** Open the home page: the product preview under the headline is the real brief. Click "Read today's brief". "This is Limelight's morning brief." Read action 1, open its sources and click one product to show the price is real.
3. **Ask it (25 s).** Click a starter question in the "Ask Ocularis" panel on the right, or type "Why is Beechtree cheaper than us on 2-piece?". Point at the tool calls appearing, then at the answer correcting the premise (Beechtree is pricier) and "every figure came from a tool result".
4. **Anywhere (20 s).** Switch to "ColourPop" in the top bar (makeup, USD, complaints from Reddit and the BBB), then "TALA" (activewear, GBP, Trustpilot). Same agent; segments the model built from the stores' own product types. Ask a follow-up such as "and on leggings?".
5. **How it's built (20 s).** Olostep Answers finds rivals, one scrape per store reads 250 products, Search finds complaints. Code computes every figure; the model picks and words, and anything with an unbacked number is thrown out.
6. **Business (15 s).** A daily scan costs about 10 credits per brand; a new brand in a new country took about 54. Leads and brand mentions are next. End on the case study page (`/hackathon`) if there is time.

## If something breaks

| Problem                                         | Fallback                                                                                                   |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Live site (https://ocularis123.vercel.app) down | Run `npm run dev` locally; briefs are in `data/brands/<id>/brief.json`                                     |
| "Ask Ocularis" says it is busy                  | Wait 5 seconds; it answers one question at a time                                                          |
| Groq daily limit                                | Calls switch to the fallback model by themselves; answers get plainer. Avoid long testing the night before |
| Olostep errors in the morning                   | Keep yesterday's brief; say it's from the last scan                                                        |
| Groq errors                                     | The page shows the last saved brief; it needs no model to render                                           |
| Anything else                                   | Play the backup video                                                                                      |
