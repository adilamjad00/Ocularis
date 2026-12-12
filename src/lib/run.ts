import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { advise } from "./advise";
import { buildFacts, type Brief } from "./brief";
import { diff, pricePosition, summarize, type Store, type WatchList } from "./catalog";
import type { Theme } from "./pains";

export type Snapshot = { takenAt: string; stores: Store[] };
export type Pains = { themes: Theme[]; credits: number };

const DATA = path.join(process.cwd(), "data");

async function readJson<T>(file: string): Promise<T | null> {
  try {
    return JSON.parse(await readFile(path.join(DATA, file), "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export const loadPains = () => readJson<Pains>("pains.json");
export const loadWatchList = () => readJson<WatchList>("stores.json");

// The newest snapshot, and one at least 6 hours older when there is one, so changes mean "overnight".
export async function loadSnapshots(): Promise<{ now: Snapshot; previous: Snapshot | null }> {
  const files = (await readdir(path.join(DATA, "snapshots"))).filter((f) => f.endsWith(".json")).sort().reverse();
  const [latest, ...older] = files;
  if (!latest) throw new Error('No snapshot yet. Run "npm run scan" first.');
  const now = (await readJson<Snapshot>(`snapshots/${latest}`))!;
  return { now, previous: await previousTo(now, older) };
}

export async function previousTo(now: Snapshot, olderFiles?: string[]): Promise<Snapshot | null> {
  const files =
    olderFiles ?? (await readdir(path.join(DATA, "snapshots"))).filter((f) => f.endsWith(".json")).sort().reverse();
  let previous: Snapshot | null = null;
  for (const file of files) {
    const candidate = (await readJson<Snapshot>(`snapshots/${file}`))!;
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

export async function makeBrief(now: Snapshot, previous: Snapshot | null, pains: Pains | null, scanCredits: number) {
  const [own, ...rivals] = now.stores;
  if (!own) throw new Error("The snapshot has no stores");
  const facts = buildFacts(own, rivals, previous?.stores, pains?.themes);
  const t0 = Date.now();
  const { actions, model } = await advise(own.name, facts);
  const brief: Brief = {
    generatedAt: new Date().toISOString(),
    snapshotAt: now.takenAt,
    previousAt: previous?.takenAt ?? null,
    brand: own.name,
    model,
    actions,
    position: pricePosition(own, rivals),
    pains: pains?.themes ?? [],
    painCredits: pains?.credits ?? 0,
    stores: now.stores.map((s) => ({ name: s.name, ...summarize(s.items) })),
    scanCredits,
    briefSeconds: Math.round((Date.now() - t0) / 100) / 10,
  };
  return { brief, facts };
}

// What /api/run streams to the page, one JSON object per line.
export type RunEvent =
  | { type: "step"; label: string; detail: string; ms: number; credits: number }
  | { type: "done"; brief: Brief; credits: number }
  | { type: "error"; message: string };
