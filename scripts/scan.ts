// Snapshot a brand and its rivals, then compare with the previous snapshot. About 1 credit per store.
// Usage: npm run scan [-- <brand id>]   (default limelight; run "npm run scout" for a new brand first)
import { segmentTypes } from "../src/lib/advise";
import { brandArg, loadBrand, readBrandJson, writeBrandJson } from "../src/lib/brands";
import { fetchFeed, fetchListing } from "../src/lib/calls";
import {
  applySegments,
  cleanSegments,
  diff,
  pricePosition,
  productTypes,
  summarize,
  type Store,
  type WatchList,
} from "../src/lib/catalog";
import { loadSnapshots } from "../src/lib/run";

const brand = await loadBrand(brandArg(process.argv[2]));
const list = await readBrandJson<WatchList>(brand.id, "stores.json");
if (!list?.length) throw new Error(`No store list for ${brand.id}. Run "npm run scout" first.`);

// A store that showed it has no product feed is skipped, so it doesn't cost a credit every scan,
// unless it has a category page to read instead (1 credit for up to 250 products).
const watched = list.filter((s, i) => i === 0 || s.feed !== false || s.listing);
for (const s of list) if (!watched.includes(s)) console.log("SKIP", s.url, "(no product feed)");

const read = (s: WatchList[number]) => (s.listing ? fetchListing(s.listing, brand.country) : fetchFeed(s.url, brand.country));
const results = await Promise.allSettled(watched.map(read));

const stores: Store[] = [];
let credits = 0;
results.forEach((r, i) => {
  const entry = watched[i]!;
  if (r.status === "rejected") {
    if (String(r.reason).includes("No product feed")) entry.feed = false;
    return console.log("FAIL", entry.url, String(r.reason).slice(0, 200));
  }
  if (entry.listing) stores.push({ name: entry.id, url: entry.url, items: r.value.value, stock: false });
  else {
    entry.feed = true;
    stores.push({ name: entry.id, url: entry.url, items: r.value.value });
  }
  credits += r.value.credits ?? 0;
});
await writeBrandJson(brand.id, "stores.json", list);

const [own, ...rivals] = stores;
if (!own || own.url !== watched[0]!.url) throw new Error("The brand's own catalog could not be read, so nothing was saved.");

if (brand.segments === "types") {
  // Known types keep their segment between scans, so prices stay comparable; only new types go to the model.
  const known = (await readBrandJson<Record<string, string>>(brand.id, "segments.json")) ?? {};
  const fresh = productTypes(stores).filter((t) => !(t.type in known));
  if (fresh.length) {
    const assignments = await segmentTypes(brand, fresh);
    Object.assign(known, cleanSegments(assignments, fresh));
    await writeBrandJson(brand.id, "segments.json", known);
  }
  applySegments(stores, known);
  console.log(`Segments: ${[...new Set(Object.values(known))].sort().join(", ")}`);
}

// The newest saved snapshot, if any, before this one is written.
const before = await loadSnapshots(brand.id).then((s) => s.now, () => null);
const takenAt = new Date().toISOString();
await writeBrandJson(brand.id, `snapshots/${takenAt.replaceAll(":", "-")}.json`, { takenAt, stores });

console.table(Object.fromEntries(stores.map((s) => [s.name, summarize(s)])));
console.table(pricePosition(own, rivals).map(({ rivals: r, ...row }) => ({ ...row, rivals: r.length })));
console.log(`Credits this run: ${credits}`);

if (before) {
  console.log(`\nChanges since ${before.takenAt}`);
  for (const store of stores) {
    const old = before.stores.find((s) => s.url === store.url);
    if (!old) continue;
    const counts: Record<string, number> = {};
    for (const c of diff(old.items, store.items)) counts[c.kind] = (counts[c.kind] ?? 0) + 1;
    if (Object.keys(counts).length) console.log(store.name, counts);
  }
}
