import { z } from "zod";
import { parseJson } from "./product";

export type Item = {
  id: number;
  title: string;
  url: string;
  segment: string;
  type?: string; // the store's own product type; absent in Limelight snapshots from before the type-based segments
  price: number; // what a shopper pays now
  was: number | null; // pre-discount price, null when not on sale
  available: boolean;
};

// stock is false for a store read from a category page: its tiles show prices but not stock,
// so its sold-out count is unknown rather than zero.
export type Store = { name: string; url: string; items: Item[]; stock?: false };

const Feed = z.object({
  products: z.array(
    z.object({
      id: z.number(),
      title: z.string(),
      handle: z.string(),
      product_type: z.string().default(""),
      tags: z.array(z.string()).default([]),
      variants: z.array(
        z.object({ price: z.coerce.number(), compare_at_price: z.coerce.number().nullish(), available: z.boolean() }),
      ),
    }),
  ),
});

// Rough, comparable buckets across brands, read from the title, type and tags.
export function segmentOf(text: string): string {
  const t = text.toLowerCase();
  if (/\b(girls?|boys?|kids|junior|infants?)\b/.test(t)) return "kids";
  const pieces = t.match(/\b([123])\s*-?\s*(piece|pc)\b/)?.[1];
  const kind = pieces
    ? `${pieces}-piece`
    : /\b(kurta|kurti|shirt)\b/.test(t)
      ? "kurta/shirt"
      : /\b(trousers?|pants)\b/.test(t)
        ? "trousers"
        : /\b(dupatta|shawl|scarf|stole)\b/.test(t)
          ? "dupatta/shawl"
          : "other";
  return /\bunstitched\b/.test(t) && kind !== "other" ? `${kind} unstitched` : kind;
}

// A Shopify /products.json body. Returns [] when the text is not a product feed.
export function parseFeed(raw: unknown, origin: string): Item[] {
  // Olostep's text output hard-wraps long lines, leaving raw line breaks inside JSON strings.
  const feed = Feed.safeParse(parseJson(typeof raw === "string" ? raw.replace(/[\r\n]+/g, " ") : raw));
  if (!feed.success) return [];
  return feed.data.products.flatMap((p) => {
    const priced = p.variants.filter((v) => v.price > 0);
    if (!priced.length) return [];
    const cheapest = priced.reduce((a, b) => (b.price < a.price ? b : a));
    const was = cheapest.compare_at_price ?? 0;
    return {
      id: p.id,
      title: p.title,
      url: `${origin}/products/${p.handle}`,
      segment: segmentOf([p.title, p.product_type, ...p.tags].join(" ")),
      type: p.product_type.trim(),
      price: cheapest.price,
      was: was > cheapest.price ? was : null,
      available: priced.some((v) => v.available),
    };
  });
}

const ENTITIES: Record<string, string> = { amp: "&", quot: '"', "#39": "'", "#x27": "'", lt: "<", gt: ">", nbsp: " " };
const text = (html: string) =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&(amp|quot|#39|#x27|lt|gt|nbsp);/g, (_, e: string) => ENTITIES[e]!)
    .replace(/\s+/g, " ")
    .trim();

// A stable numeric id for a product code such as "5-26-401-E-F1-VG_MULTI" (FNV-1a), so diffs work as with Shopify ids.
const numericId = (code: string) => {
  let h = 0x811c9dc5;
  for (const c of code) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  return h;
};

// A Salesforce Commerce Cloud category page (Khaadi, Sapphire), read as HTML: each tile has a
// "pdp-link" with the product link and name, then a price block whose values sit in content="...".
// One page with ?sz=250 holds 250 products, so a store without a Shopify feed still costs 1 credit.
// Tiles show no stock, so every item counts as available and the store is marked stock: false.
export function parseListing(html: string, origin: string): Item[] {
  const items: Item[] = [];
  const seen = new Set<string>();
  for (const tile of html.split(/<div class="pdp-link">/).slice(1)) {
    const link = tile.match(/<a\b[^>]*\bhref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
    const priceBlock = tile.match(/<div class="price">([\s\S]*?)<\/div>/)?.[1] ?? "";
    const values = [...priceBlock.matchAll(/content="(\d+(?:\.\d+)?)"/g)].map((m) => Number(m[1])).filter((n) => n > 0);
    if (!link || !values.length) continue;
    const path = link[1]!.split("?")[0]!;
    const title = text(link[2]!);
    if (!title || seen.has(path)) continue;
    seen.add(path);
    const subtitle = text(tile.match(/<div class="subtitle">([\s\S]*?)<\/div>/)?.[1] ?? "");
    const price = Math.min(...values);
    const was = Math.max(...values);
    items.push({
      id: numericId(path),
      title,
      url: new URL(path, origin).href,
      segment: segmentOf([title, subtitle, path.replace(/[-/]/g, " ")].join(" ")),
      type: subtitle,
      price,
      was: was > price ? was : null,
      available: true,
    });
  }
  return items;
}

export function median(values: number[]): number | null {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid]! : Math.round((s[mid - 1]! + s[mid]!) / 2);
}

export function summarize(store: Pick<Store, "items" | "stock">) {
  const { items } = store;
  const onSale = items.filter((i) => i.was !== null);
  return {
    products: items.length,
    onSale: onSale.length,
    medianDiscountPct: median(onSale.map((i) => Math.round((1 - i.price / i.was!) * 100))),
    soldOut: store.stock === false ? null : items.filter((i) => !i.available).length,
  };
}

// Median in-stock price per segment, own brand against the rivals' middle.
export function pricePosition(own: Store, rivals: Store[], minItems = 5) {
  const medianIn = (s: Store, segment: string) => {
    const prices = s.items.filter((i) => i.available && i.segment === segment).map((i) => i.price);
    return prices.length >= minItems ? median(prices) : null;
  };
  return [...new Set(own.items.map((i) => i.segment))].flatMap((segment) => {
    const mine = segment === "other" ? null : medianIn(own, segment);
    if (mine === null) return [];
    const theirs = rivals.flatMap((r) => {
      const price = medianIn(r, segment);
      return price === null ? [] : [{ store: r.name, price }];
    });
    const market = median(theirs.map((t) => t.price));
    if (market === null) return [];
    return { segment, mine, market, gapPct: Math.round((mine / market - 1) * 100), rivals: theirs };
  });
}

export type Change = { kind: "new" | "price_down" | "price_up" | "sold_out" | "restocked"; item: Item; from?: number };

// The feed holds only the newest products, so a missing item is not reported as removed.
export function diff(before: Item[], after: Item[]): Change[] {
  const old = new Map(before.map((i) => [i.id, i]));
  return after.flatMap((item): Change[] => {
    const prev = old.get(item.id);
    if (!prev) return [{ kind: "new", item }];
    const changes: Change[] = [];
    if (item.price !== prev.price) {
      changes.push({ kind: item.price < prev.price ? "price_down" : "price_up", item, from: prev.price });
    }
    if (item.available !== prev.available) changes.push({ kind: item.available ? "restocked" : "sold_out", item });
    return changes;
  });
}

// A short id from a store's address: pk.sapphireonline.pk -> sapphireonline, www.limelight.pk -> limelight.
// "www.", "shop." and country subdomains ("pk.", "uk.") name a store's front door, not the store.
// Only with three or more labels, so a short domain such as hm.com keeps its name.
export const storeId = (url: string) => {
  const labels = new URL(url).hostname.split(".");
  if (labels.length > 2 && /^(?:www|shop|store|[a-z]{2})$/.test(labels[0]!)) labels.shift();
  return labels[0]!;
};

// The brand first, then its rivals. feed is false once a store has shown it has no product feed.
// listing is a category page to read instead, for a store whose platform has no feed (see parseListing).
export type WatchList = { id: string; url: string; feed: boolean | null; listing?: string; name?: string; source?: string }[];

export function watchList(ownUrl: string, rivals: (string | null | { url: string | null; name: string })[]): WatchList {
  const list: WatchList = [];
  for (const entry of [ownUrl, ...rivals]) {
    const url = typeof entry === "string" || entry === null ? entry : entry.url;
    if (!url) continue;
    const origin = new URL(url).origin;
    const name = typeof entry === "object" && entry ? entry.name : undefined;
    if (!list.some((s) => s.id === storeId(origin))) list.push({ id: storeId(origin), url: origin, feed: null, ...(name && { name }) });
  }
  return list;
}

// Store's product types -> segment names from the model. A product whose type says nothing ("Bundle",
// "COSMETICS", a collection name) gets the segment its title names, if exactly one does.
export function applySegments(stores: Store[], segments: Record<string, string>) {
  const names = [...new Set(Object.values(segments))].filter((n) => n !== "other");
  const inTitle = (title: string) => {
    const words = ` ${title.toLowerCase().replace(/[^a-z0-9&/ -]+/g, " ")} `;
    const hits = names.filter((n) => words.includes(` ${n} `) || words.includes(` ${n}s `) || words.includes(` ${n.replace(/s$/, "")} `));
    return hits.length === 1 ? hits[0]! : "other";
  };
  for (const store of stores)
    for (const item of store.items) {
      const byType = segments[item.type ?? ""] ?? "other";
      item.segment = byType === "other" ? inTitle(item.title) : byType;
    }
}

// The product types worth naming, most common first, each with a sample title for context.
export function productTypes(stores: Store[], max = 400): { type: string; count: number; example: string }[] {
  const byType = new Map<string, { count: number; example: string }>();
  for (const item of stores.flatMap((s) => s.items)) {
    if (!item.type) continue;
    const entry = byType.get(item.type) ?? { count: 0, example: item.title };
    entry.count++;
    byType.set(item.type, entry);
  }
  return [...byType]
    .map(([type, e]) => ({ type, ...e }))
    .sort((a, b) => b.count - a.count)
    .slice(0, max);
}

// Model output is untrusted: keep only known types and short plain segment names. Of those names, the `max`
// covering the most products survive; types under any other name become "other".
export function cleanSegments(
  assignments: { type: string; segment: string }[],
  types: { type: string; count: number }[],
  max = 10,
): Record<string, string> {
  const named: Record<string, string> = {};
  for (const { type, segment } of assignments) {
    if (!types.some((t) => t.type === type) || type in named) continue;
    const name = segment.trim().toLowerCase();
    named[type] = /^[a-z0-9][a-z0-9 &/-]{0,29}$/.test(name) ? name : "other";
  }
  const size = new Map<string, number>();
  for (const t of types) if (named[t.type] && named[t.type] !== "other") size.set(named[t.type]!, (size.get(named[t.type]!) ?? 0) + t.count);
  const kept = new Set([...size].sort((a, b) => b[1] - a[1]).slice(0, max).map(([name]) => name));
  return Object.fromEntries(Object.entries(named).map(([type, name]) => [type, kept.has(name) ? name : "other"]));
}
