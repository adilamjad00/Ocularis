// Onboard a brand, find its rivals and save them to data/stores.json for "npm run scan".
// Usage: npm run scout -- https://www.limelight.pk
import { writeFile } from "node:fs/promises";
import { watchList } from "../src/lib/catalog";
import { findRivals, onboard } from "../src/lib/scout";

const url = process.argv[2] ?? "https://www.limelight.pk";

const profile = await onboard(url);
console.log("PROFILE", profile.value, `${profile.ms} ms`, profile.cached ? "(cached)" : "");

const rivals = await findRivals(profile.value, url);
console.log("RIVALS", rivals.value, `${rivals.ms} ms`, rivals.cached ? "(cached)" : "");
console.log("SOURCES", rivals.sources);

const stores = watchList(url, rivals.value.map((r) => r.url));
await writeFile("data/stores.json", JSON.stringify(stores, null, 2));
console.log(`Saved ${stores.length} stores to data/stores.json`);
