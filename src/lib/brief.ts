import { diff, median, pricePosition, summarize, type Item, type Store } from "./catalog";
import type { Theme } from "./pains";

export type Link = { label: string; url: string };
export type Fact = { id: string; text: string; links: Link[] };
export type Draft = { title: string; why: string; factIds: string[] };
export type Action = { title: string; why: string; facts: Fact[] };

export type Brief = {
  generatedAt: string;
  snapshotAt: string;
  previousAt: string | null;
  brand: string; // store id of the brand's own store
  brandName: string;
  market: string;
  currency: string;
  model: string;
  // Median price per segment at each saved scan, oldest first: own brand against the rivals' median.
  history?: { segment: string; points: { at: string; mine: number; market: number }[] }[];
  actions: Action[];
  position: ReturnType<typeof pricePosition>;
  pains: Theme[];
  painCredits: number;
  stores: (ReturnType<typeof summarize> & { name: string })[];
  scanCredits: number;
  briefSeconds: number;
};

// "PKR 3,499", "USD 12.5": the code stays in the text, so the grounding check sees plain numbers.
export const money = (n: number, currency: string) =>
  `${currency} ${n.toLocaleString("en-US", { maximumFractionDigits: n >= 1000 ? 0 : 2 })}`;
const pct = (part: number, whole: number) => Math.round((part / whole) * 100);

const CHANGE_TEXT = {
  new: "listed new products",
  price_down: "cut prices",
  price_up: "raised prices",
  sold_out: "sold out",
  restocked: "restocked",
} as const;

// Every figure in the brief comes from here. Scraped titles appear only in link labels, never in fact text.
export function buildFacts(
  own: Store,
  rivals: Store[],
  previous: Store[] = [],
  pains: Theme[] = [],
  currency = "PKR",
): Fact[] {
  const price = (n: number) => money(n, currency);
  const link = (store: string, i: Item): Link => ({ label: `${store}: ${i.title}, ${price(i.price)}`, url: i.url });
  // The in-stock product closest to the store's median, so a reader can check the figure.
  const typical = (store: Store, segment: string): Link[] => {
    const items = store.items.filter((i) => i.available && i.segment === segment);
    const mid = median(items.map((i) => i.price));
    if (mid === null) return [];
    const [closest] = [...items].sort((a, b) => Math.abs(a.price - mid) - Math.abs(b.price - mid));
    return [link(store.name, closest!)];
  };
  const facts: Fact[] = [];
  const add = (text: string, links: Link[]) => facts.push({ id: `f${facts.length + 1}`, text, links });

  for (const rival of rivals) {
    const before = previous.find((s) => s.url === rival.url);
    if (!before) continue;
    const changes = diff(before.items, rival.items);
    for (const kind of Object.keys(CHANGE_TEXT) as (keyof typeof CHANGE_TEXT)[]) {
      const hits = changes.filter((c) => c.kind === kind);
      if (!hits.length) continue;
      add(
        `Since the last scan ${rival.name} ${CHANGE_TEXT[kind]}: ${hits.length} items.`,
        hits.slice(0, 5).map((c) => link(rival.name, c.item)),
      );
    }
  }

  for (const p of pricePosition(own, rivals)) {
    const compared = rivals.filter((r) => p.rivals.some((x) => x.store === r.name));
    add(
      `${p.segment}: ${own.name} median is ${price(p.mine)}, the rivals' median is ${price(p.market)} ` +
        `across ${p.rivals.length} rivals' newest listings (gap ${p.gapPct}%).`,
      [own, ...compared].flatMap((s) => typical(s, p.segment)).slice(0, 6),
    );
  }

  for (const store of [own, ...rivals]) {
    const s = summarize(store);
    if (pct(s.onSale, s.products) >= 10) {
      const deepest = store.items.filter((i) => i.was).sort((a, b) => a.price / a.was! - b.price / b.was!);
      add(
        `${store.name} has ${s.onSale} of ${s.products} newest listings on sale, median discount ${s.medianDiscountPct}%.`,
        deepest.slice(0, 3).map((i) => link(store.name, i)),
      );
    }
    if (store !== own && s.soldOut !== null && pct(s.soldOut, s.products) >= 15) {
      const gone = store.items.filter((i) => !i.available);
      const bySegment = new Map<string, number>();
      for (const i of gone) if (i.segment !== "other") bySegment.set(i.segment, (bySegment.get(i.segment) ?? 0) + 1);
      const [top] = [...bySegment].sort((a, b) => b[1] - a[1]);
      if (!top) continue;
      const [segment, count] = top;
      const mine = own.items.filter((i) => i.available && i.segment === segment).length;
      add(
        `${store.name} has ${s.soldOut} of ${s.products} newest listings sold out, ${count} of them ${segment}; ` +
          `among ${own.name}'s newest listings, ${mine} ${segment} are in stock.`,
        gone.filter((i) => i.segment === segment).slice(0, 3).map((i) => link(store.name, i)),
      );
    }
  }
  for (const t of pains.slice(0, 6)) {
    add(
      `Customers complain about ${t.brand}, ${t.category}: ${t.count} complaints across ${t.pages} web pages.`,
      t.quotes.slice(0, 3).map((q) => ({ label: `${new URL(q.url).hostname}: "${quote(q.text)}"`, url: q.url })),
    );
  }
  return facts;
}

const quote = (text: string) => (text.length > 140 ? `${text.slice(0, 140).trimEnd()}...` : text);

const WORDS = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(" ");

// Figures in a text, written as digits or as words up to twenty. "zero" and "one" are skipped: they are
// mostly pronouns ("one of them") and would reject good drafts.
export const numbers = (text: string) => [
  ...(text.match(/\d[\d,]*(\.\d+)?/g) ?? []).map((n) => n.replaceAll(",", "")),
  ...(text.toLowerCase().match(/\b[a-z]+\b/g) ?? []).flatMap((w) => (WORDS.indexOf(w) > 1 ? [String(WORDS.indexOf(w))] : [])),
];

// The model likes to cite "(f5)" inline; the ids are not figures and mean nothing to a reader.
const withoutRefs = (text: string) => text.replace(/\s*\((?:\s*f\d+\s*,?)+\)/g, "");

// Model output is untrusted: keep an action only if its facts exist and every number in it comes from them.
export function ground(drafts: Draft[], facts: Fact[]): Action[] {
  return drafts.flatMap((d) => {
    const cited = d.factIds.map((id) => facts.find((f) => f.id === id));
    if (!cited.length || cited.some((f) => !f)) return [];
    const used = cited as Fact[];
    const allowed = new Set(used.flatMap((f) => numbers(f.text)));
    const title = withoutRefs(d.title);
    const why = withoutRefs(d.why);
    if (numbers(`${title} ${why}`).some((n) => !allowed.has(n))) return [];
    return { title, why, facts: used };
  });
}
