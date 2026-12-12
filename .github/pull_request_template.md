## What and why

<!-- What changed, and the problem it solves. Link the issue: Closes #… -->

## How I tested it

<!-- Commands you ran and what you saw. Screenshots for UI changes. -->

## Checklist

- [ ] `npm test`, `npm run typecheck` and `npm run build` pass
- [ ] New behaviour has a test, or a fix has a regression test
- [ ] Every new Olostep call goes through `metered()`, and I've noted its credit cost
- [ ] Model output is parsed with Zod and grounded before it's shown
- [ ] No keys, `.env` files or large binaries in the diff
