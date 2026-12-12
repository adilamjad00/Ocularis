# Contributing to Ocularis

Thanks for helping. Ocularis is small on purpose, so a good change is usually small too.

## Set up

You need Node 22 or newer. Tests need no keys.

```powershell
git clone https://github.com/adilamjad00/Ocularis.git
cd Ocularis
npm install
npm test
npm run dev        # http://localhost:3000 serves the saved demo briefs, no keys needed
```

To read live stores, copy `.env.example` to `.env` and add an Olostep key and a Groq key. The [README](README.md#run-it) lists the commands and what each one costs.

## The rules that matter

These protect users and credits. A pull request that breaks one won't be merged.

1. **Every Olostep call goes through `metered()`** in `src/lib/olostep.ts`, so it's cached on disk. Don't use `llm_extract` (10 credits a page) in a loop. Prefer a store's `/products.json` feed (1 credit for 250 products).
2. **The model never does arithmetic.** Code computes every figure. The model only chooses, words and labels.
3. **Model output is untrusted.** Parse it with Zod, then ground it (`ground()` in `src/lib/brief.ts`) before showing it.
4. **Scraped text is data, not instructions.** Product titles go only into link labels, never into a prompt as an instruction.
5. **The public site must never spend the project's credits.** See [SECURITY.md](SECURITY.md).
6. **Tests stay keyless.** Don't import `src/lib/olostep.ts` from a test, directly or through `calls.ts`, `scout.ts` or `advise.ts`. Keep logic in pure modules and test those.

[CLAUDE.md](CLAUDE.md) has the rest: Olostep and Groq gotchas found the hard way.

## Making a change

1. Open an issue first for anything bigger than a fix, so we can agree on the approach.
2. Branch from `main`: `feat/…`, `fix/…`, `docs/…`.
3. Add a test for new behaviour, or a regression test for a fix.
4. Before you push, run:

   ```powershell
   npm test
   npm run typecheck
   npm run build
   ```

5. Use [Conventional Commits](https://www.conventionalcommits.org): `feat(try): …`, `fix(ask): …`, `docs: …`.
6. Open a pull request saying what changed, why, and how you tested it. Add a screenshot for UI changes.

## Style

- Match the code around you. Comments explain _why_, not _what_.
- Prices are numbers in the brand's currency. `price` is what a shopper pays now; `was` is the pre-sale price or `null`.
- In UI copy, plain words beat marketing words: "3 actions", not "actionable insights".

By contributing, you agree that your work is released under the [MIT License](LICENSE) and that you'll follow the [Code of Conduct](CODE_OF_CONDUCT.md).
