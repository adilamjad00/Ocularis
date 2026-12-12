import { client, metered } from "./olostep";
import { parseFeed, parseListing } from "./catalog";
import { scrapeLocation } from "./product";

// Cache plain data only: SDK result objects carry the client, API key included.
// Credit figures are Olostep's documented prices; only Search reports actual use.

export async function mapSite(request: { url: string; topN: number; includeUrls?: string[] }) {
  return metered("map", request, async () => {
    const res = await client().maps.create(request);
    const urls: string[] = [];
    for await (const url of res.urls()) urls.push(url);
    return { value: urls, credits: 1 };
  });
}

// Returns the model's raw output. Validate it before use.
export async function extractJson(url: string, schema: Record<string, unknown>, prompt: string, country = "PK") {
  const request = { url, country: scrapeLocation(country), formats: ["json"], llmExtract: { schema, prompt } };
  return metered("extract", request, async () => {
    const res = await client().scrapes.create(request);
    return { value: res.json_content ?? null, credits: 10 };
  });
}

export async function answer(task: string, jsonFormat: Record<string, unknown>) {
  const request = { task, jsonFormat };
  return metered("answer", request, async () => {
    const res = await client().answers.create(request);
    return { value: { json: res.json_content ?? null, sources: res.sources }, credits: 20 };
  });
}

// Shopify product feed: up to 250 products for one plain scrape, no model involved.
// Cached per hour, so reruns are free and each new hour takes a fresh snapshot.
export async function fetchFeed(origin: string, country: string) {
  // country= asks Shopify for that market's prices. Without it Sana Safinaz added 15% for a foreign visitor.
  const url = `${origin}/products.json?limit=250&country=${country}`;
  return metered("feed", { url, hour: new Date().toISOString().slice(0, 13) }, async () => {
    const res = await client().scrapes.create({ url, country: scrapeLocation(country), formats: ["text"] });
    const items = parseFeed(res.text_content, origin);
    if (!items.length) throw new Error(`No product feed at ${url}`);
    return { value: items, credits: 1 };
  });
}

// A category page's HTML for a store with no Shopify feed (parseListing): 250 products for one scrape,
// where AI extraction would cost 10 credits per product. Cached per hour, like the feeds.
export async function fetchListing(url: string, country: string) {
  return metered("listing", { url, hour: new Date().toISOString().slice(0, 13) }, async () => {
    const res = await client().scrapes.create({ url, country: scrapeLocation(country), formats: ["html"] });
    const items = parseListing(res.html_content ?? "", new URL(url).origin);
    if (!items.length) throw new Error(`No product tiles at ${url}`);
    return { value: items, credits: 1 };
  });
}

// Search plus the markdown of each result page. Costs 15 for the search and 1 per page; Search reports its use.
export async function searchPages(query: string, limit = 5) {
  const request = { query, limit, scrapeOptions: { formats: ["markdown"] } };
  return metered("search-pages", request, async () => {
    const res = await client().searches.create(request);
    const pages = res.links.map((l) => ({
      url: l.url,
      title: l.title,
      // The search snippet often holds the best quotes; page text is capped to keep the cache small.
      text: `${l.description ?? ""}\n${(l.markdown_content ?? "").slice(0, 20_000)}`,
    }));
    return { value: pages, credits: res.credits_consumed };
  });
}
