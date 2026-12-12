// Snapshot the brand and its rivals, then compare with the previous snapshot. About 1 credit per store.
// Usage: npm run scan [-- https://own.pk https://rival-a.pk ...]
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { fetchFeed } from "../src/lib/calls";
import { diff, pricePosition, summarize, type Store } from "../src/lib/catalog";

const args = process.argv.slice(2);
const urls = args.length
  ? args
  : [
      "https://www.limelight.pk",
      "https://beechtree.pk",
      "https://sanasafinaz.com",
      "https://generation.com.pk",
      "https://www.mariab.pk",
      "https://nishatlinen.com",
      "https://crossstitch.pk",
      "https://edenrobe.com",
    ];

const results = await Promise.allSettled(
  urls.map(async (url) => {
    const res = await fetchFeed(new URL(url).origin);
    const name = new URL(url).hostname.replace(/^www\./, "").split(".")[0]!;
    return { store: { name, url, items: res.value }, credits: res.credits };
  }),
);

const stores: Store[] = [];
let credits = 0;
results.forEach((r, i) => {
  if (r.status === "rejected") return console.log("FAIL", urls[i], String(r.reason).slice(0, 200));
  stores.push(r.value.store);
  credits += r.value.credits ?? 0;
});

const [own, ...rivals] = stores;
if (!own || own.url !== urls[0]) throw new Error("The brand's own catalog could not be read, so nothing was saved.");

const DIR = "data/snapshots";
await mkdir(DIR, { recursive: true });
const previous = (await readdir(DIR)).filter((f) => f.endsWith(".json")).sort().at(-1);
const takenAt = new Date().toISOString();
await writeFile(`${DIR}/${takenAt.replaceAll(":", "-")}.json`, JSON.stringify({ takenAt, stores }));

console.table(Object.fromEntries(stores.map((s) => [s.name, summarize(s.items)])));
console.table(pricePosition(own, rivals).map(({ rivals: r, ...row }) => ({ ...row, rivals: r.length })));
console.log(`Credits this run: ${credits}`);

if (previous) {
  const before: { takenAt: string; stores: Store[] } = JSON.parse(await readFile(`${DIR}/${previous}`, "utf8"));
  console.log(`\nChanges since ${before.takenAt}`);
  for (const store of stores) {
    const old = before.stores.find((s) => s.url === store.url);
    if (!old) continue;
    const counts: Record<string, number> = {};
    for (const c of diff(old.items, store.items)) counts[c.kind] = (counts[c.kind] ?? 0) + 1;
    if (Object.keys(counts).length) console.log(store.name, counts);
  }
}
