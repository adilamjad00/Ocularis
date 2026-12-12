import { diff, median, pricePosition, summarize, type Item, type Store } from "./catalog";

export type Link = { label: string; url: string };
export type Fact = { id: string; text: string; links: Link[] };
export type Draft = { title: string; why: string; factIds: string[] };
export type Action = { title: string; why: string; facts: Fact[] };

export type Brief = {
  generatedAt: string;
  snapshotAt: string;
  previousAt: string | null;
  brand: string;
  model: string;
  actions: Action[];
  position: ReturnType<typeof pricePosition>;
  stores: (ReturnType<typeof summarize> & { name: string })[];
  scanCredits: number;
  briefSeconds: number;
};

const pkr = (n: number) => `PKR ${Math.round(n).toLocaleString("en-US")}`;
const link = (store: string, i: Item): Link => ({ label: `${store}: ${i.title}, ${pkr(i.price)}`, url: i.url });
const pct = (part: number, whole: number) => Math.round((part / whole) * 100);

// The in-stock product closest to the store's median, so a reader can check the figure.
function typical(store: Store, segment: string): Link[] {
  const items = store.items.filter((i) => i.available && i.segment === segment);
  const mid = median(items.map((i) => i.price));
  if (mid === null) return [];
  const [closest] = [...items].sort((a, b) => Math.abs(a.price - mid) - Math.abs(b.price - mid));
  return [link(store.name, closest!)];
}

const CHANGE_TEXT = {
  new: "listed new products",
  price_down: "cut prices",
  price_up: "raised prices",
  sold_out: "sold out",
  restocked: "restocked",
} as const;

// Every figure in the brief comes from here. Scraped titles appear only in link labels, never in fact text.
export function buildFacts(own: Store, rivals: Store[], previous: Store[] = []): Fact[] {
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
      `${p.segment}: ${own.name} median is ${pkr(p.mine)}, the rivals' median is ${pkr(p.market)} ` +
        `across ${p.rivals.length} rivals' newest listings (gap ${p.gapPct}%).`,
      [own, ...compared].flatMap((s) => typical(s, p.segment)).slice(0, 6),
    );
  }

  for (const store of [own, ...rivals]) {
    const s = summarize(store.items);
    if (pct(s.onSale, s.products) >= 10) {
      const deepest = store.items.filter((i) => i.was).sort((a, b) => a.price / a.was! - b.price / b.was!);
      add(
        `${store.name} has ${s.onSale} of ${s.products} newest listings on sale, median discount ${s.medianDiscountPct}%.`,
        deepest.slice(0, 3).map((i) => link(store.name, i)),
      );
    }
    if (store !== own && pct(s.soldOut, s.products) >= 15) {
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
  return facts;
}

const numbers = (text: string) => (text.match(/\d[\d,]*(\.\d+)?/g) ?? []).map((n) => n.replaceAll(",", ""));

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
