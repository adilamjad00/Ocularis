import { readdir } from "node:fs/promises";
import { advise } from "./advise";
import { brandPath, readBrandJson, type Brand } from "./brands";
import { buildFacts, type Brief } from "./brief";
import { diff, pricePosition, summarize, type Store, type WatchList } from "./catalog";
import { brandName, type Theme } from "./pains";

export type Snapshot = { takenAt: string; stores: Store[] };
export type Pains = { themes: Theme[]; credits: number };

export const loadPains = (brand: string) => readBrandJson<Pains>(brand, "pains.json");
export const loadWatchList = (brand: string) => readBrandJson<WatchList>(brand, "stores.json");
export const loadBrief = (brand: string) => readBrandJson<Brief>(brand, "brief.json");

async function snapshotFiles(brand: string): Promise<string[]> {
  try {
    return (await readdir(brandPath(brand, "snapshots"))).filter((f) => f.endsWith(".json")).sort().reverse();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

// Price position at every saved scan, per segment, for the trend chart. Segments with one point are kept:
// the page decides what is worth drawing.
export async function priceHistory(brand: string, upTo: Snapshot): Promise<NonNullable<Brief["history"]>> {
  const files = (await snapshotFiles(brand)).reverse();
  const snapshots = await Promise.all(files.map((f) => readBrandJson<Snapshot>(brand, "snapshots", f)));
  const series = new Map<string, { at: string; mine: number; market: number }[]>();
  for (const snap of [...snapshots.filter((s): s is Snapshot => s !== null), upTo]) {
    if (Date.parse(snap.takenAt) > Date.parse(upTo.takenAt)) continue;
    const [own, ...rivals] = snap.stores;
    if (!own) continue;
    for (const p of pricePosition(own, rivals)) {
      const points = series.get(p.segment) ?? [];
      if (!points.some((x) => x.at === snap.takenAt)) points.push({ at: snap.takenAt, mine: p.mine, market: p.market });
      series.set(p.segment, points);
    }
  }
  return [...series].map(([segment, points]) => ({ segment, points: points.sort((a, b) => a.at.localeCompare(b.at)) }));
}

// The newest snapshot, and one at least 6 hours older when there is one, so changes mean "overnight".
export async function loadSnapshots(brand: string): Promise<{ now: Snapshot; previous: Snapshot | null }> {
  const [latest, ...older] = await snapshotFiles(brand);
  if (!latest) throw new Error(`No snapshot yet. Run "npm run scan -- ${brand}" first.`);
  const now = (await readBrandJson<Snapshot>(brand, "snapshots", latest))!;
  return { now, previous: await previousTo(brand, now, older) };
}

export async function previousTo(brand: string, now: Snapshot, olderFiles?: string[]): Promise<Snapshot | null> {
  const files = olderFiles ?? (await snapshotFiles(brand));
  let previous: Snapshot | null = null;
  for (const file of files) {
    const candidate = (await readBrandJson<Snapshot>(brand, "snapshots", file))!;
    if (Date.parse(candidate.takenAt) >= Date.parse(now.takenAt)) continue;
    previous = candidate;
    if (Date.parse(now.takenAt) - Date.parse(candidate.takenAt) >= 6 * 3600_000) break;
  }
  return previous;
}

export function changeCount(now: Snapshot, previous: Snapshot | null): number {
  if (!previous) return 0;
  return now.stores.reduce((sum, store) => {
    const old = previous.stores.find((s) => s.url === store.url);
    return sum + (old ? diff(old.items, store.items).length : 0);
  }, 0);
}

export async function makeBrief(
  brand: Brand,
  now: Snapshot,
  previous: Snapshot | null,
  pains: Pains | null,
  scanCredits: number,
  // A visitor's brand has no saved scans, and may share an id with one of ours, so it skips history.
  { history = true }: { history?: boolean } = {},
) {
  const [own, ...rivals] = now.stores;
  if (!own) throw new Error("The snapshot has no stores");
  // Facts are built from store ids ("wearetala"); readers and the model should see names ("TALA").
  const names = now.stores.map((s) => [s.name, s.name === brand.id ? brand.name : brandName(s.name)] as const);
  const named = (text: string) =>
    names.reduce((t, [id, name]) => t.replace(new RegExp(`(^|[^a-z0-9.])${id}(?![a-z0-9])`, "g"), `$1${name}`), text);
  const facts = buildFacts(own, rivals, previous?.stores, pains?.themes, brand.currency).map((f) => ({
    ...f,
    text: named(f.text),
    links: f.links.map((l) => ({ ...l, label: l.label.replace(/^[a-z0-9]+(?=: )/, (id) => named(id)) })),
  }));
  const t0 = Date.now();
  const { actions, model } = await advise(brand, facts);
  const result: Brief = {
    generatedAt: new Date().toISOString(),
    snapshotAt: now.takenAt,
    previousAt: previous?.takenAt ?? null,
    brand: own.name,
    brandName: brand.name,
    market: brand.market,
    currency: brand.currency,
    model,
    history: history ? await priceHistory(brand.id, now) : [],
    actions,
    position: pricePosition(own, rivals),
    pains: pains?.themes ?? [],
    painCredits: pains?.credits ?? 0,
    stores: now.stores.map((s) => ({ name: s.name, ...summarize(s) })),
    scanCredits,
    briefSeconds: Math.round((Date.now() - t0) / 100) / 10,
  };
  return { brief: result, facts };
}

// What /api/run streams to the page, one JSON object per line.
export type RunEvent =
  | { type: "step"; label: string; detail: string; ms: number; credits: number }
  | { type: "done"; brief: Brief; credits: number }
  | { type: "error"; message: string };
