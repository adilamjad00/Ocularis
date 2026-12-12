import type { Brand } from "./brands";
import { numbers } from "./brief";
import { diff, median, pricePosition, summarize, type Item, type Store } from "./catalog";
import { brandName, type Theme } from "./pains";

// The tools "Ask Ocularis" can call. Each reads saved data only (never Olostep) and returns small, plain objects:
// a few hundred tokens each, so a whole question fits Groq's per-minute token limit.
export type AskData = { brand: Brand; stores: Store[]; previous: Store[] | null; themes: Theme[] };

const nameOf = (data: AskData, id: string) => (id === data.brand.id ? data.brand.name : brandName(id));
const findStore = (data: AskData, store?: string) => {
  if (!store) return null;
  const key = store.toLowerCase().replace(/[^a-z0-9]/g, "");
  return data.stores.find((s) => s.name === key || nameOf(data, s.name).toLowerCase().replace(/[^a-z0-9]/g, "") === key) ?? null;
};
const brief = (item: Item) => ({
  title: item.title.slice(0, 70),
  segment: item.segment,
  price: item.price,
  was: item.was,
  inStock: item.available,
  url: item.url,
});

export const segmentsOf = (data: AskData) => [...new Set(data.stores.flatMap((s) => s.items.map((i) => i.segment)))].sort();

export function storeOverview(data: AskData) {
  // The brand and its rivals come back apart, so "which rival..." can never pick the brand itself.
  const row = (s: Store) => ({ store: nameOf(data, s.name), id: s.name, ...summarize(s.items) });
  const [own, ...rivals] = data.stores;
  return { ourBrand: own ? row(own) : null, rivals: rivals.map(row) };
}

export function priceGaps(data: AskData, segment?: string) {
  const [own, ...rivals] = data.stores;
  if (!own) return [];
  return pricePosition(own, rivals, 3)
    .filter((p) => !segment || p.segment === segment)
    .map((p) => ({
      segment: p.segment,
      ownMedian: p.mine,
      rivalsMedian: p.market,
      gapPct: p.gapPct,
      rivals: p.rivals.map((r) => ({ store: nameOf(data, r.store), median: r.price })),
    }));
}

export function findProducts(
  data: AskData,
  q: { store?: string; segment?: string; sort: "cheapest" | "priciest" | "deepest_discount" | "newest"; inStockOnly: boolean; limit: number },
) {
  const store = findStore(data, q.store);
  if (q.store && !store) return { error: `No store called "${q.store}". Stores: ${data.stores.map((s) => nameOf(data, s.name)).join(", ")}` };
  const items = (store ? [store] : data.stores).flatMap((s) =>
    s.items.map((i) => ({ store: nameOf(data, s.name), item: i })),
  );
  const discount = (i: Item) => (i.was ? (i.was - i.price) / i.was : 0);
  const order = {
    cheapest: (a: Item, b: Item) => a.price - b.price,
    priciest: (a: Item, b: Item) => b.price - a.price,
    deepest_discount: (a: Item, b: Item) => discount(b) - discount(a),
    newest: () => 0, // feeds list newest first
  }[q.sort];
  const matches = items
    .filter(({ item }) => (!q.segment || item.segment === q.segment) && (!q.inStockOnly || item.available))
    .filter(({ item }) => q.sort !== "deepest_discount" || item.was !== null)
    .sort((a, b) => order(a.item, b.item));
  return {
    matched: matches.length,
    medianPrice: median(matches.map((m) => m.item.price)),
    products: matches.slice(0, Math.min(q.limit, 8)).map((m) => ({ store: m.store, ...brief(m.item) })),
  };
}

export function complaints(data: AskData, store?: string) {
  const id = store ? findStore(data, store)?.name : undefined;
  return data.themes
    .filter((t) => !store || t.brand === id)
    .map((t) => ({
      brand: nameOf(data, t.brand),
      category: t.category,
      complaints: t.count,
      pages: t.pages,
      quotes: t.quotes.slice(0, 2).map((q) => ({ text: q.text.slice(0, 160), url: q.url })),
    }));
}

export function changes(data: AskData, store?: string) {
  if (!data.previous) return { note: "Only one scan so far, so there is nothing to compare yet." };
  const only = findStore(data, store);
  return (only ? [only] : data.stores).map((s) => {
    const old = data.previous!.find((p) => p.url === s.url);
    const found = old ? diff(old.items, s.items) : [];
    const counts: Record<string, number> = {};
    for (const c of found) counts[c.kind] = (counts[c.kind] ?? 0) + 1;
    return {
      store: nameOf(data, s.name),
      counts,
      examples: found.slice(0, 3).map((c) => ({ kind: c.kind, from: c.from ?? null, ...brief(c.item) })),
    };
  });
}

// The answer is untrusted: every figure in it must come from a tool result (or the question itself).
export function unsupportedNumbers(answer: string, toolOutputs: unknown[], question: string): string[] {
  const known = new Set([...numbers(JSON.stringify(toolOutputs)), ...numbers(question)].map(Number));
  return [...new Set(numbers(answer))].filter((n) => !known.has(Number(n)));
}

// Links worth showing under an answer: product and source URLs that came back from tools, nothing else.
export function linksIn(toolOutputs: unknown[], max = 6): { label: string; url: string }[] {
  const links: { label: string; url: string }[] = [];
  const walk = (value: unknown) => {
    if (Array.isArray(value)) return value.forEach(walk);
    if (!value || typeof value !== "object") return;
    const v = value as Record<string, unknown>;
    if (typeof v.url === "string" && /^https:\/\//.test(v.url) && !links.some((l) => l.url === v.url)) {
      const label = typeof v.title === "string" ? `${v.store ?? ""} ${v.title}`.trim() : new URL(v.url).hostname;
      links.push({ label, url: v.url });
    }
    Object.values(v).forEach(walk);
  };
  walk(toolOutputs);
  return links.slice(0, max);
}
