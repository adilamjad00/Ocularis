// Customer pain radar: complaint snippets from web pages, sorted into fixed categories.
// The model only labels snippets by id; counts, quotes and links all come from code.

export const CATEGORIES = [
  "late or missing delivery",
  "wrong or damaged item",
  "refunds and exchanges",
  "customer service",
  "product quality",
  "size, fit or shade",
  "sale and pricing",
  "website and payment",
] as const;
export type Category = (typeof CATEGORIES)[number];

export type Page = { url: string; title: string; text: string };
export type Snippet = { id: string; url: string; text: string };
export type Label = { id: string; brand: string; category: string };
export type Theme = { brand: string; category: Category; count: number; pages: number; quotes: Snippet[] };

const clean = (line: string) =>
  line
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "") // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links keep their text
    .replace(/^[\s>#*\-\d.]+/, "")
    .replace(/[*_`]+/g, "")
    .replace(/\s+/g, " ")
    .trim()
    // Review-site furniture around the customer's words.
    .replace(/^Review of .*?\b\d+ (?:minutes?|hours?|days?|weeks?|months?) ago\s+/i, "")
    .replace(/\s+[A-Z][a-z]+ \d{1,2}, \d{4}(?:\s+(?:Unprompted|Invited|Verified) review)?$/, "");

const norm = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

// The same review shows up on several pages, split at different points: treat shared openings as one.
const isRepeat = (a: string, b: string) => a.includes(b.slice(0, 60)) || b.includes(a.slice(0, 60));

// Paragraph-sized pieces of page text that could be a customer's words. Pages take turns, so a long page
// can't crowd out the others before the cap.
export function snippetsOf(pages: Page[], perPage = 25, max = 300): Snippet[] {
  const perPageLists = pages.map((page) =>
    page.text
      .split(/\n+|\.\.\.\s/)
      .filter((raw) => raw.split("](").length - 1 <= 1)
      .map(clean)
      .filter((text) => text.length >= 60 && text.length <= 700)
      .slice(0, perPage * 2)
      .map((text) => ({ url: page.url, text })),
  );
  const kept: { url: string; text: string; key: string }[] = [];
  const taken = new Map<string, number>();
  for (let round = 0; kept.length < max && perPageLists.some((l) => l.length > round); round++) {
    for (const list of perPageLists) {
      const candidate = list[round];
      if (!candidate || kept.length >= max || (taken.get(candidate.url) ?? 0) >= perPage) continue;
      const key = norm(candidate.text);
      if (kept.some((k) => isRepeat(k.key, key))) continue;
      kept.push({ ...candidate, key });
      taken.set(candidate.url, (taken.get(candidate.url) ?? 0) + 1);
    }
  }
  return kept.map(({ url, text }, i) => ({ id: `s${i + 1}`, url, text }));
}

// The brand a page is about when its address names one of the stores, e.g. trustpilot.com/review/beechtree.pk.
export function pageBrand(url: string, stores: { id: string; url: string }[]): string | null {
  const address = url.toLowerCase();
  const hit = stores.find((s) => address.includes(new URL(s.url).hostname.replace(/^www\./, "")));
  return hit?.id ?? null;
}

// Model labels are untrusted: unknown ids, brands and categories are dropped, and so is a brand that
// contradicts the page's own. A theme needs two complaints.
export function themesOf(
  snippets: Snippet[],
  labels: Label[],
  brands: string[],
  brandOfPage: (url: string) => string | null = () => null,
  minCount = 2,
): Theme[] {
  const byId = new Map(snippets.map((s) => [s.id, s]));
  const groups = new Map<string, { brand: string; category: Category; quotes: Snippet[] }>();
  const used = new Set<string>();
  for (const l of labels) {
    const snippet = byId.get(l.id);
    const category = CATEGORIES.find((c) => c === l.category);
    if (!snippet || !category || !brands.includes(l.brand) || used.has(l.id)) continue;
    const forced = brandOfPage(snippet.url);
    if (forced && forced !== l.brand) continue;
    used.add(l.id);
    const key = `${l.brand}|${category}`;
    const group = groups.get(key) ?? { brand: l.brand, category, quotes: [] };
    group.quotes.push(snippet);
    groups.set(key, group);
  }
  return [...groups.values()]
    .filter((g) => g.quotes.length >= minCount)
    .map((g) => ({ ...g, count: g.quotes.length, pages: new Set(g.quotes.map((q) => q.url)).size }))
    .sort((a, b) => b.count - a.count || b.pages - a.pages);
}

const NAMES: Record<string, string> = {
  sanasafinaz: "Sana Safinaz",
  mariab: "Maria.B",
  nishatlinen: "Nishat Linen",
  crossstitch: "Cross Stitch",
  sapphireonline: "Sapphire",
  khaadi: "Khaadi",
  colourpop: "ColourPop",
  shopmissa: "Shop Miss A",
  kyliecosmetics: "Kylie Cosmetics",
  fentybeauty: "Fenty Beauty",
  rarebeauty: "Rare Beauty",
  elfcosmetics: "e.l.f. Cosmetics",
  lagirlusa: "L.A. Girl",
  thegymking: "Gym King",
  bambooclothing: "BAM Clothing",
  wearetala: "TALA",
  aybl: "AYBL",
};

// Store ids are hostnames; searches and readers need the brand's own name.
export const brandName = (id: string) => NAMES[id] ?? id.charAt(0).toUpperCase() + id.slice(1);
