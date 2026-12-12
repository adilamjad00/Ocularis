// Turn a brand's latest snapshot into data/brands/<id>/brief.json, which the web page shows.
// Usage: npm run brief [-- <brand id>]   (run "npm run scan" first; "npm run radar" adds customer complaints)
import { brandArg, loadBrand, writeBrandJson } from "../src/lib/brands";
import { loadPains, loadSnapshots, makeBrief } from "../src/lib/run";

const brand = await loadBrand(brandArg(process.argv[2]));
const { now, previous } = await loadSnapshots(brand.id);
// One plain scrape per store when the scan was fresh.
const { brief, facts } = await makeBrief(brand, now, previous, await loadPains(brand.id), now.stores.length);
await writeBrandJson(brand.id, "brief.json", brief);

console.log(`${facts.length} facts, ${brief.actions.length} actions, ${brief.briefSeconds}s`);
console.log(previous ? `Compared with ${previous.takenAt}` : "No earlier snapshot to compare with");
for (const [i, a] of brief.actions.entries()) {
  console.log(`\n${i + 1}. ${a.title}\n   ${a.why}\n   ${a.facts.map((f) => f.id).join(", ")}`);
}
