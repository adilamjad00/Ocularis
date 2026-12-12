import type { Brand } from "./brands";
import { segmentTypes } from "./advise";
import { fetchFeed } from "./calls";
import { applySegments, cleanSegments, productTypes, storeId, watchList, type Store } from "./catalog";
import { makeBrief, type RunEvent } from "./run";
import { findRivals, onboard } from "./scout";
import { COUNTRIES, type TryInput } from "./try";

const MAX_RIVALS = 7;

// A store that blocks readers can hold a call for two minutes through the client's timeout and retry. A rival is
// optional, so the run moves on without it after 45 seconds.
function within<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("too slow")), ms);
  });
  return Promise.race([promise, late]).finally(() => clearTimeout(timer));
}

// One visitor's brand, end to end, with nothing written to disk: their store first (1 credit, and the run stops
// there if it has no product feed), then its profile (10), its rivals (20), every rival's feed (1 each), segments
// and the brief from the model. Run inside withKeys(), so every call uses the visitor's keys.
export async function tryStore(input: Omit<TryInput, "olostepKey" | "groqKey">, send: (e: RunEvent) => void) {
  const { name: market, currency } = COUNTRIES[input.country]!;
  const origin = input.url;
  let credits = 0;
  const step = async <T>(label: string, run: () => Promise<{ value: T; credits?: number | null }>, detail: (v: T) => string) => {
    const t0 = Date.now();
    const out = await run();
    credits += out.credits ?? 0;
    send({ type: "step", label, detail: detail(out.value), ms: Date.now() - t0, credits: out.credits ?? 0 });
    return out.value;
  };

  const ownItems = await step(
    "Read your store",
    () =>
      fetchFeed(origin, input.country).catch((error) => {
        if (String(error).includes("No product feed"))
          throw new Error(`${origin} has no public product feed (/products.json). Ocularis reads Shopify stores for now.`);
        throw error;
      }),
    (items) => `${items.length} products from ${new URL(origin).hostname}'s own product feed.`,
  );

  const profile = await step("Learn what you sell", () => onboard(origin, input.country), (p) => `${p.name}: ${p.categories.slice(0, 5).join(", ")}.`);

  const rivals = await step(
    "Find your rivals",
    () => findRivals(profile, origin, market),
    (r) => (r.length ? `Olostep Answers named ${r.map((x) => x.name).join(", ")}.` : "No rivals with their own store were found."),
  );

  const list = watchList(origin, rivals.map((r) => r.url)).slice(0, MAX_RIVALS + 1);
  const results = await step(
    `Read ${list.length - 1} rival stores`,
    async () => {
      const settled = await Promise.allSettled(list.slice(1).map((s) => within(fetchFeed(s.url, input.country), 45_000)));
      const ok = settled.flatMap((r, i) => (r.status === "fulfilled" ? [{ entry: list[i + 1]!, items: r.value.value, credits: r.value.credits ?? 0 }] : []));
      return { value: ok, credits: ok.reduce((n, r) => n + r.credits, 0) };
    },
    (ok) => `${ok.length} of ${list.length - 1} have a readable product feed; the others were skipped.`,
  );
  if (!results.length) throw new Error("None of the rivals found has a readable product feed, so there is nothing to compare with.");

  const id = storeId(origin);
  const brand: Brand = { id, name: profile.name, url: origin, country: input.country, currency, market, segments: "types" };
  const stores: Store[] = [{ name: id, url: origin, items: ownItems }, ...results.map((r) => ({ name: r.entry.id, url: r.entry.url, items: r.items }))];

  const types = productTypes(stores);
  if (types.length) {
    await step(
      "Group products into segments",
      async () => {
        const known = cleanSegments(await segmentTypes(brand, types), types);
        applySegments(stores, known);
        return { value: new Set(Object.values(known)), credits: 0 };
      },
      (segments) => `${[...segments].filter((s) => s !== "other").slice(0, 8).join(", ")}.`,
    );
  }

  const now = { takenAt: new Date().toISOString(), stores };
  const { brief } = await step(
    "Write the brief",
    async () => ({ value: await makeBrief(brand, now, null, null, credits, { history: false }), credits: 0 }),
    (b) => `${b.brief.actions.length} actions, each checked against the facts it cites.`,
  );
  return { brief: { ...brief, scanCredits: credits }, credits };
}
