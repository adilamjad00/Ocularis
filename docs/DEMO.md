# Demo runbook

## Morning before the demo

```powershell
npm run scan     # about 8 credits; must run at least 6 hours after the last scan to show overnight changes
npm run brief    # free; rerun until the three actions read well, then stop
npm test
npm run build
```

Then commit `data/` and push so the deployed page updates. If the scan fails for a rival, the brief still works from the stores that answered.

## Two-minute script

1. **Problem (15 s).** A Pakistani fashion brand's team checks rivals' sites by hand, if at all. Prices and sales change overnight.
2. **The brief (40 s).** Open the page. "This is Limelight's morning brief." Read action 1, open its sources and click one product to show the price is real.
3. **How it's built (30 s).** Olostep Answers found the 8 rivals. Olostep read about 2,000 products from 8 stores for 8 credits. Code computes the figures; the model only picks and words the actions, and any action with a number not in its facts is thrown out.
4. **Watch it work (20 s).** Press "Run now": each step appears with its seconds and credits, then fresh actions. Point at the compare step's change count since yesterday's scan.
5. **Business (15 s).** A daily scan costs about 8 credits per brand, so a few hundred a month. Leads and brand mentions are next.

## If something breaks

| Problem | Fallback |
|---|---|
| Live site (https://nazar-olostep.vercel.app) down | Run `npm run dev` locally; the brief is in `data/brief.json` |
| Olostep errors in the morning | Keep yesterday's brief; say it's from the last scan |
| Groq errors | The page shows the last saved brief; it needs no model to render |
| Anything else | Play the backup video |
