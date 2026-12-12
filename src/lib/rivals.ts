import { z } from "zod";
import { parseJson } from "./product";

export type Rival = { name: string; url: string | null; why: string | null };

const RawRivals = z.object({
  rivals: z.array(z.object({ name: z.string(), website: z.string().nullish(), why: z.string().nullish() })),
});

const found = (v: string | null | undefined) => (v && v !== "NOT_FOUND" ? v : null);

function siteOf(value: string | null): URL | null {
  if (!value) return null;
  const url = URL.parse(value.includes("://") ? value : `https://${value}`);
  return url && url.protocol.startsWith("http") && url.hostname.includes(".") ? url : null;
}

const host = (url: URL) => url.hostname.replace(/^(www|pk)\./, "");

// Model output: drop unnamed entries, the brand itself and repeats. A missing website stays null.
export function parseRivals(raw: unknown, ownUrl: string): Rival[] {
  const parsed = RawRivals.safeParse(parseJson(raw));
  if (!parsed.success) return [];
  const own = siteOf(ownUrl);
  const seen = new Set<string>(own ? [host(own)] : []);
  const rivals: Rival[] = [];
  for (const r of parsed.data.rivals) {
    const name = found(r.name);
    if (!name) continue;
    const site = siteOf(found(r.website));
    const key = site ? host(site) : name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    rivals.push({ name, url: site?.origin ?? null, why: found(r.why) });
  }
  return rivals.slice(0, 8);
}
