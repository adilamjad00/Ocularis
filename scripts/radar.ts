// Customer pain radar: complaints about the brand and its top rivals, grouped into themes.
// Writes data/pains.json, which "npm run brief" folds into the brief. About 20 Olostep credits per query.
// Usage: npm run radar   (run "npm run scan" first: it supplies the brand and rivals)
import { readdir, readFile, writeFile } from "node:fs/promises";
import { labelComplaints } from "../src/lib/advise";
import { searchPages } from "../src/lib/calls";
import type { Store } from "../src/lib/catalog";
import { brandName, pageBrand, snippetsOf, themesOf, type Page } from "../src/lib/pains";

const DIR = "data/snapshots";
const latest = (await readdir(DIR)).filter((f) => f.endsWith(".json")).sort().at(-1);
if (!latest) throw new Error('No snapshot yet. Run "npm run scan" first.');
const { stores }: { stores: Store[] } = JSON.parse(await readFile(`${DIR}/${latest}`, "utf8"));
const [own, ...rivals] = stores.map((s) => ({ id: s.name, name: brandName(s.name) }));
const watched = rivals.slice(0, 3);

const queries = [
  `${own!.name} online order complaint`,
  `${own!.name} clothing review refund delivery problem`,
  `${watched.map((r) => `"${r.name}"`).join(" OR ")} online order complaint`,
];

const t0 = Date.now();
const pages: Page[] = [];
let credits = 0;
for (const query of queries) {
  const res = await searchPages(query);
  credits += res.cost ?? 0;
  console.log(`${res.cost} credits${res.cached ? " (cached)" : ""}  ${res.value.length} pages  ${query}`);
  for (const page of res.value) {
    // Same-name shops abroad (limelightcollection.co.uk, limelightstore.ae) and news pages are not this brand.
    const host = new URL(page.url).hostname;
    // The stores' own pages are policy text and product grids, not customers' words.
    const ownStore = stores.some((s) => new URL(s.url).hostname.replace(/^www\./, "") === host.replace(/^www\./, ""));
    const relevant = !ownStore && /trustpilot|complaint|reddit|facebook|linkedin|instagram|\.pk$/.test(host);
    if (relevant && !pages.some((p) => p.url === page.url)) pages.push(page);
  }
}

const snippets = snippetsOf(pages);
const labels = await labelComplaints(snippets, [own!, ...watched]);
const themes = themesOf(snippets, labels, [own!.id, ...watched.map((r) => r.id)], (url) =>
  pageBrand(url, stores.map((s) => ({ id: s.name, url: s.url }))),
);

await writeFile(
  "data/pains.json",
  JSON.stringify({ generatedAt: new Date().toISOString(), queries, credits, seconds: Math.round((Date.now() - t0) / 1000), themes }, null, 2),
);

console.log(`${labels.length} of ${snippets.length} snippets labelled`);
const complaints = labels.filter((l) => l.category !== "none").length;
console.log(`\n${pages.length} pages, ${snippets.length} snippets, ${complaints} labelled complaints, ${credits} credits when searched`);
for (const t of themes) console.log(`${t.brand.padEnd(12)} ${t.category.padEnd(30)} ${t.count} complaints, ${t.pages} pages`);
