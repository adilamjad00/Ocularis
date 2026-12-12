// Turn the latest snapshot into data/brief.json, which the web page shows.
// Usage: npm run brief   (run "npm run scan" first)
import { readdir, readFile, writeFile } from "node:fs/promises";
import { advise } from "../src/lib/advise";
import { buildFacts, type Brief } from "../src/lib/brief";
import { pricePosition, summarize, type Store } from "../src/lib/catalog";

const DIR = "data/snapshots";
const files = (await readdir(DIR)).filter((f) => f.endsWith(".json")).sort();
const read = async (file: string): Promise<{ takenAt: string; stores: Store[] }> =>
  JSON.parse(await readFile(`${DIR}/${file}`, "utf8"));

const latest = files.at(-1);
if (!latest) throw new Error('No snapshot yet. Run "npm run scan" first.');
const now = await read(latest);
// Compare with a snapshot at least 6 hours older when there is one, so changes mean "overnight".
const older = [...files].reverse();
let previous: Awaited<ReturnType<typeof read>> | null = null;
for (const file of older.slice(1)) {
  previous = await read(file);
  if (Date.parse(now.takenAt) - Date.parse(previous.takenAt) >= 6 * 3600_000) break;
}

const [own, ...rivals] = now.stores;
const facts = buildFacts(own!, rivals, previous?.stores);
const t0 = Date.now();
const { actions, model } = await advise(own!.name, facts);

const brief: Brief = {
  generatedAt: new Date().toISOString(),
  snapshotAt: now.takenAt,
  previousAt: previous?.takenAt ?? null,
  brand: own!.name,
  model,
  actions,
  position: pricePosition(own!, rivals),
  stores: now.stores.map((s) => ({ name: s.name, ...summarize(s.items) })),
  scanCredits: now.stores.length, // one plain scrape per store
  briefSeconds: Math.round((Date.now() - t0) / 100) / 10,
};
await writeFile("data/brief.json", JSON.stringify(brief, null, 2));

console.log(`${facts.length} facts, ${actions.length} actions, ${brief.briefSeconds}s`);
for (const [i, a] of actions.entries()) console.log(`\n${i + 1}. ${a.title}\n   ${a.why}\n   ${a.facts.map((f) => f.id).join(", ")}`);
