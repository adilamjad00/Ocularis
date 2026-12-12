import Olostep from "olostep";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { visitorKeys } from "./keys";

// Short timeout and one retry, so a stalled call fails fast in the demo.
const make = (apiKey: string | undefined) => new Olostep({ apiKey, timeoutMs: 60_000, retry: { maxRetries: 1, initialDelayMs: 1000 } });

// Ours is made on first use, not at import, so a deploy without our key can still serve visitors' runs.
let ours: Olostep | null = null;
const theirs = new WeakMap<object, Olostep>();

// The visitor's client inside withKeys(), ours everywhere else.
export function client(): Olostep {
  const keys = visitorKeys();
  if (!keys) return (ours ??= make(process.env.OLOSTEP_API_KEY));
  let c = theirs.get(keys);
  if (!c) theirs.set(keys, (c = make(keys.olostep)));
  return c;
}

const CACHE_DIR = path.join(process.cwd(), "data", "cache");

// credits is null when the API does not report it for that call.
// cost is what the call cost when it was made, also on a cache hit.
export type Metered<T> = { value: T; credits: number | null; cost: number | null; ms: number; cached: boolean };

// Disk cache keyed by call name and args. A repeat run costs zero credits.
export async function metered<T>(
  name: string,
  args: unknown,
  run: () => Promise<{ value: T; credits: number | null }>,
): Promise<Metered<T>> {
  // A visitor's run pays with their own credits, and a deploy's disk is read-only, so it is not cached.
  // TRY_CACHE=1 lets a local test reuse the cache instead of spending credits again.
  if (visitorKeys() && process.env.TRY_CACHE !== "1") {
    const t0 = Date.now();
    const out = await run();
    return { value: out.value, credits: out.credits, cost: out.credits, ms: Date.now() - t0, cached: false };
  }
  const key = createHash("sha1").update(name + JSON.stringify(args)).digest("hex");
  const file = path.join(CACHE_DIR, `${name}-${key}.json`);
  try {
    const hit = JSON.parse(await readFile(file, "utf8")) as { value: T; credits?: number | null };
    return { value: hit.value, credits: 0, cost: hit.credits ?? null, ms: 0, cached: true };
  } catch {}
  const t0 = Date.now();
  const out = await run();
  await mkdir(CACHE_DIR, { recursive: true });
  await writeFile(file, JSON.stringify({ value: out.value, credits: out.credits }));
  return { value: out.value, credits: out.credits, cost: out.credits, ms: Date.now() - t0, cached: false };
}
