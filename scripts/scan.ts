// Snapshot the brand and its rivals, then compare with the previous snapshot. About 1 credit per store.
// Usage: npm run scan [-- https://own.pk https://rival-a.pk ...]   (default: data/stores.json from "npm run scout")
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { fetchFeed } from "../src/lib/calls";
import { diff, pricePosition, summarize, watchList, type Store, type WatchList } from "../src/lib/catalog";

const args = process.argv.slice(2);
const LIST = "data/stores.json";
let list: WatchList;
if (args.length) list = watchList(args[0]!, args.slice(1));
else {
  try {
    list = JSON.parse(await readFile(LIST, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    throw new Error('No store list. Run "npm run scout -- <brand url>" first, or pass store URLs.');
  }
}
// A store that showed it has no product feed is skipped, so it doesn't cost a credit every scan.
const watched = list.filter((s, i) => i === 0 || s.feed !== false);
for (const s of list) if (!watched.includes(s)) console.log("SKIP", s.url, "(no product feed)");

const results = await Promise.allSettled(watched.map((s) => fetchFeed(s.url)));

const stores: Store[] = [];
let credits = 0;
results.forEach((r, i) => {
  const entry = watched[i]!;
  if (r.status === "rejected") {
    if (String(r.reason).includes("No product feed")) entry.feed = false;
    return console.log("FAIL", entry.url, String(r.reason).slice(0, 200));
  }
  entry.feed = true;
  stores.push({ name: entry.id, url: entry.url, items: r.value.value });
  credits += r.value.credits ?? 0;
});
if (!args.length) await writeFile(LIST, JSON.stringify(list, null, 2));

const [own, ...rivals] = stores;
if (!own || own.url !== watched[0]!.url) throw new Error("The brand's own catalog could not be read, so nothing was saved.");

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
