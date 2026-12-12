// Customer pain radar: complaints about the brand and its top rivals, grouped into themes.
// Writes data/brands/<id>/pains.json, which "npm run brief" folds into the brief. About 20 credits per query.
// Usage: npm run radar [-- <brand id> [queries]]   (run "npm run scan" first: it supplies the brand and rivals)
// Queries defaults to 3: two about the brand, one about its top 3 rivals. Pass 1 to search only the brand.
import { labelComplaints } from "../src/lib/advise";
import { brandArg, loadBrand, writeBrandJson } from "../src/lib/brands";
import { searchPages } from "../src/lib/calls";
import { brandName, pageBrand, snippetsOf, themesOf, type Page } from "../src/lib/pains";
import { loadSnapshots } from "../src/lib/run";

const brand = await loadBrand(brandArg(process.argv[2]));
const queryCount = Number(process.argv[3] ?? 3);
const { stores } = (await loadSnapshots(brand.id)).now;
const [own, ...rivals] = stores.map((s) => ({ id: s.name, name: s.name === brand.id ? brand.name : brandName(s.name) }));
const watched = rivals.slice(0, 3);

// The Limelight wording is kept so its cached searches still match.
const queries = [
  `${own!.name} online order complaint`,
  brand.segments === "titles"
    ? `${own!.name} clothing review refund delivery problem`
    : `${own!.name} review refund delivery problem`,
  `${watched.map((r) => `"${r.name}"`).join(" OR ")} online order complaint`,
].slice(0, queryCount === 1 ? 1 : 3);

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
    const local = new RegExp(`\\.${brand.country.toLowerCase()}$`).test(host);
    const relevant = !ownStore && (local || /trustpilot|complaint|reddit|facebook|linkedin|instagram|sitejabber|bbb\.org/.test(host));
    if (relevant && !pages.some((p) => p.url === page.url)) pages.push(page);
  }
}

const snippets = snippetsOf(pages);
const labels = await labelComplaints(snippets, [own!, ...watched]);
const themes = themesOf(snippets, labels, [own!.id, ...watched.map((r) => r.id)], (url) =>
  pageBrand(url, stores.map((s) => ({ id: s.name, url: s.url }))),
);

await writeBrandJson(brand.id, "pains.json", {
  generatedAt: new Date().toISOString(),
  queries,
  credits,
  seconds: Math.round((Date.now() - t0) / 1000),
  themes,
});

console.log(`${labels.length} of ${snippets.length} snippets labelled`);
const complaints = labels.filter((l) => l.category !== "none").length;
console.log(`\n${pages.length} pages, ${snippets.length} snippets, ${complaints} labelled complaints, ${credits} credits when searched`);
for (const t of themes) console.log(`${t.brand.padEnd(12)} ${t.category.padEnd(30)} ${t.count} complaints, ${t.pages} pages`);
