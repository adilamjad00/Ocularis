// Onboard a brand: read its profile, find its rivals, and save data/brands/<id>/brand.json and stores.json.
// About 30 Olostep credits the first time (profile 10, rivals 20); cached after that.
// Usage: npm run scout -- <store url> [COUNTRY] [CURRENCY] [titles|types] [--add <url>...] [--drop <id>...]
//   npm run scout -- https://www.limelight.pk PK PKR titles
//   npm run scout -- https://colourpop.com US USD types --add https://kyliecosmetics.com --drop bluemercury
// --add and --drop let the owner correct the found rivals: they know their market better than a search does.
import { readBrandJson, writeBrandJson, type Brand } from "../src/lib/brands";
import { storeId, watchList } from "../src/lib/catalog";
import { findRivals, onboard } from "../src/lib/scout";

const args = process.argv.slice(2);
const flag = (name: string) => {
  const start = args.indexOf(name);
  if (start < 0) return [];
  const end = args.findIndex((a, i) => i > start && a.startsWith("--"));
  return args.slice(start + 1, end < 0 ? undefined : end);
};
const added = flag("--add");
const dropped = flag("--drop");
const firstFlag = args.findIndex((a) => a.startsWith("--"));
const [url, country = "PK", currency = "PKR", segments = "types"] = firstFlag < 0 ? args : args.slice(0, firstFlag);
if (!url) throw new Error("Usage: npm run scout -- <store url> [COUNTRY] [CURRENCY] [titles|types]");
if (!/^[A-Z]{2}$/.test(country) || !/^[A-Z]{3}$/.test(currency)) throw new Error("COUNTRY is like US, CURRENCY like USD");
if (segments !== "titles" && segments !== "types") throw new Error('Segments must be "titles" or "types"');

const id = storeId(url);
const market = new Intl.DisplayNames(["en"], { type: "region" }).of(country) ?? country;

const profile = await onboard(url, country);
console.log("PROFILE", profile.value, profile.cached ? "(cached)" : `${profile.ms} ms`);

const rivals = await findRivals(profile.value, url, market);
console.log("RIVALS", rivals.value, rivals.cached ? "(cached)" : `${rivals.ms} ms`);
console.log("SOURCES", rivals.sources);

const brand: Brand = { id, name: profile.value.name, url: new URL(url).origin, country, currency, market, segments };
await writeBrandJson(id, "brand.json", brand);

// Keep feed flags a scan already learned, so a store known to have no feed isn't paid for again.
const known = (await readBrandJson<ReturnType<typeof watchList>>(id, "stores.json")) ?? [];
const found = watchList(url, rivals.value.map((r) => r.url)).map((s) => s.id);
const stores = watchList(url, [...rivals.value.map((r) => r.url), ...added])
  .filter((s) => !dropped.includes(s.id))
  .map((s, i) => ({
    ...s,
    feed: known.find((k) => k.id === s.id)?.feed ?? null,
    source: i === 0 ? "brand" : found.includes(s.id) ? "found by Olostep Answers" : "added by owner",
  }));
await writeBrandJson(id, "stores.json", stores);
for (const s of stores) console.log(s.id.padEnd(16), s.source);
console.log(`Saved ${brand.name} (${market}, ${currency}) with ${stores.length - 1} rivals to data/brands/${id}/`);
