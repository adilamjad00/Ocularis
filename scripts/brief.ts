// Turn the latest snapshot into data/brief.json, which the web page shows.
// Usage: npm run brief   (run "npm run scan" first; "npm run radar" adds customer complaints)
import { writeFile } from "node:fs/promises";
import { loadPains, loadSnapshots, makeBrief } from "../src/lib/run";

const { now, previous } = await loadSnapshots();
// One plain scrape per store when the scan was fresh.
const { brief, facts } = await makeBrief(now, previous, await loadPains(), now.stores.length);
await writeFile("data/brief.json", JSON.stringify(brief, null, 2));

console.log(`${facts.length} facts, ${brief.actions.length} actions, ${brief.briefSeconds}s`);
console.log(previous ? `Compared with ${previous.takenAt}` : "No earlier snapshot to compare with");
for (const [i, a] of brief.actions.entries()) {
  console.log(`\n${i + 1}. ${a.title}\n   ${a.why}\n   ${a.facts.map((f) => f.id).join(", ")}`);
}
