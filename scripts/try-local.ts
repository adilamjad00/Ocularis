// Runs "Try it on your store" from the command line, as a visitor would, with our key in their place.
// TRY_CACHE=1 reuses cached Olostep answers, so a brand already scouted costs only its feeds.
// Usage: npm run try -- <store url> <COUNTRY>
import { withKeys } from "../src/lib/keys";
import { TryInput } from "../src/lib/try";
import { tryStore } from "../src/lib/tryrun";

const [url, country = "US"] = process.argv.slice(2);
const input = TryInput.parse({ url, country, olostepKey: process.env.OLOSTEP_API_KEY });
const { olostepKey, groqKey, ...rest } = input;
const { brief, credits } = await withKeys({ olostep: olostepKey, groq: groqKey }, () =>
  tryStore(rest, (e) => e.type === "step" && console.log(`${e.label} (${(e.ms / 1000).toFixed(1)}s, ${e.credits} credits): ${e.detail}`)),
);
console.log(`\n${brief.brandName}: ${credits} credits`);
for (const a of brief.actions) console.log(`- ${a.title}`);
console.log(`${brief.position.length} segments priced, ${brief.stores.length} stores`);
