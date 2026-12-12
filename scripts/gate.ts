// First-hour gate: can we read products and complaints for Pakistani fashion brands?
// Usage: npm run gate [-- https://brand-a.pk https://brand-b.pk https://brand-c.pk]
import { mkdir, writeFile } from "node:fs/promises";
import { extractJson, mapSite } from "../src/lib/calls";
import { client, metered } from "../src/lib/olostep";
import { isProductUrl, parseProduct, PRODUCT_PROMPT, PRODUCT_SCHEMA } from "../src/lib/product";

const olostep = client();

const args = process.argv.slice(2);
const sites = args.length
  ? args
  : ["https://pk.khaadi.com", "https://pk.sapphireonline.pk", "https://www.limelight.pk"];

async function checkSite(site: string) {
  let map = await mapSite({ url: site, topN: 200 });
  // Some stores list only collection pages first, so ask for product paths directly.
  if (!map.value.some(isProductUrl)) {
    map = await mapSite({ url: site, topN: 200, includeUrls: ["/products/**", "/collections/*/products/**"] });
  }
  // Drop tracking parameters, then try a few products: any single one can be sold out.
  const candidates = [...new Set(map.value.filter(isProductUrl).map((u) => u.split("?")[0]!))].slice(0, 3);
  if (!candidates.length)
    return { site, pass: false, urls: map.value.length, reason: "no product URL", sample: map.value.slice(0, 10) };

  const tried = [];
  for (const url of candidates) {
    const page = await extractJson(url, PRODUCT_SCHEMA, PRODUCT_PROMPT);
    const product = parseProduct(page.value);
    tried.push({ url, product, raw: page.value, ms: page.ms });
    if (product?.currency && /^(PKR|Rs\.?)$/i.test(product.currency)) {
      return { site, pass: true, urls: map.value.length, url, product, tried };
    }
  }
  return { site, pass: false, urls: map.value.length, reason: "no PKR price read", tried };
}

async function checkComplaints() {
  const query = "Khaadi OR Sapphire Pakistan online order complaint review";
  const res = await metered("search", { query, limit: 10 }, async () => {
    const r = await olostep.searches.create({ query, limit: 10 });
    const links = r.links.map(({ url, title, description }) => ({ url, title, description }));
    return { value: links, credits: r.credits_consumed };
  });
  return { query, pass: res.value.length > 0, credits: res.credits, links: res.value };
}

async function safe<T>(label: string, run: () => Promise<T>) {
  try {
    return await run();
  } catch (error) {
    return { label, pass: false as const, error: String(error) };
  }
}

const results = [];
for (const site of sites) {
  const result = await safe(site, () => checkSite(site));
  console.log(result.pass ? "PASS" : "FAIL", site, JSON.stringify(result, null, 2));
  results.push(result);
}
const complaints = await safe("complaints", checkComplaints);
console.log(complaints.pass ? "PASS" : "FAIL", "complaint search", JSON.stringify(complaints, null, 2));

await mkdir("data", { recursive: true });
await writeFile("data/gate-report.json", JSON.stringify({ results, complaints }, null, 2));

console.log(`\nProducts read: ${results.filter((r) => r.pass).length}/${results.length}`);
console.log(`Complaint search: ${complaints.pass ? "ok" : "failed"}`);
console.log("Read credits used from the Olostep dashboard. Report: data/gate-report.json");
