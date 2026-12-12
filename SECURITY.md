# Security policy

Ocularis reads public web data and, on `/try`, runs on a visitor's own API keys. We take both seriously.

## Reporting a vulnerability

Please **don't open a public issue**. Report it privately through GitHub: **Security → Report a vulnerability** on [this repository](https://github.com/adilamjad00/Ocularis/security/advisories/new).

Include what you found, how to reproduce it, and what an attacker could do with it. We aim to reply within a few days. Once a fix ships, we'll credit you in the advisory unless you'd rather stay anonymous.

Only the `main` branch and the live site (https://ocularis123.vercel.app) are supported.

## In scope

- Leaking a visitor's Olostep or Groq key (in responses, logs, errors, storage or the page)
- Making the public site spend the project's own Olostep credits
- Server-side request forgery through the store URL on `/try`
- Prompt injection that makes the model state figures its facts don't contain, or reach a tool it shouldn't
- Cross-site scripting through scraped product titles, review snippets or model output
- Path traversal through brand ids

Out of scope: rate limits on the free Groq tier, findings that need a compromised machine, and reports from automated scanners that come without a working proof.

## How Ocularis protects you

| Risk                   | What the code does                                                                                                                                                                                                                    | Where                                                           |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Visitor keys           | Held only for the length of one request in an `AsyncLocalStorage` scope. Never written to disk, logged, cached or sent back. Error messages pass through `redact()` first. The browser keeps only the finished brief, never the keys. | `src/lib/keys.ts`, `src/lib/try.ts`, `src/app/api/try/route.ts` |
| Our credits            | The public site never calls Olostep with our key. `/api/run` replays the saved scan unless `LIVE_SCAN=1`, which is never set on a deploy. `/api/try` builds its client from the visitor's key only.                                   | `src/app/api/run/route.ts`, `src/lib/olostep.ts`                |
| SSRF                   | Store URLs must be `https`, with a public hostname: no IP addresses, `localhost`, ports, credentials or local TLDs.                                                                                                                   | `storeOrigin()` in `src/lib/try.ts`                             |
| Abuse                  | A few runs per address an hour, enforced in memory per server instance. It's a brake, not a wall: Olostep bills the visitor's own key, so abuse costs the abuser.                                                                     | `RunLimiter` in `src/lib/try.ts`                                |
| Untrusted model output | Every model response is parsed with Zod, then grounded: an action citing a missing fact, or a number its facts don't contain, is dropped. The agent's answers get the same check against its tool results.                            | `src/lib/brief.ts`, `src/lib/ask.ts`                            |
| Prompt injection       | Scraped text never reaches a prompt as instructions. Product titles appear only as link labels. Review snippets are sorted into fixed categories and validated again in code. The agent's tools are read-only.                        | `src/lib/pains.ts`, `src/lib/ask.ts`                            |
| XSS                    | React escapes all rendered text. Ocularis renders no raw HTML from scraped or model content.                                                                                                                                          | `src/app/`                                                      |
| Path traversal         | Brand ids from requests and arguments go through `isBrandId()` before they touch a path.                                                                                                                                              | `src/lib/brands.ts`                                             |
| Headers                | `nosniff`, `X-Frame-Options: DENY`, a strict referrer policy, a locked-down permissions policy and HSTS on every route.                                                                                                               | `next.config.ts`                                                |
| Secrets in git         | Keys live in `.env`, which git ignores. `.env.example` lists names only.                                                                                                                                                              | `.gitignore`                                                    |

## Known limits

- The run limiter is in memory, so each serverless instance counts separately.
- There is no Content-Security-Policy yet. Next.js inline scripts need a nonce-based policy, and that's planned.
- A visitor's key is sent to our server so it can call Olostep for them. Use a key you can rotate, and rotate it if you're unsure.
