import { z } from "zod";

// Input checks and helpers for "Try it on your store". Pure, so it is tested without the Olostep SDK.

// Printable ASCII, no spaces: every Olostep and Groq key looks like this, and nothing else gets near a header.
const key = z.string().trim().regex(/^[\x21-\x7e]{8,200}$/, "That doesn't look like an API key");

// Countries offered on the form, with the currency their shoppers pay in.
export const COUNTRIES: Record<string, { name: string; currency: string }> = {
  US: { name: "United States", currency: "USD" },
  GB: { name: "United Kingdom", currency: "GBP" },
  PK: { name: "Pakistan", currency: "PKR" },
  IN: { name: "India", currency: "INR" },
  AE: { name: "United Arab Emirates", currency: "AED" },
  SA: { name: "Saudi Arabia", currency: "SAR" },
  CA: { name: "Canada", currency: "CAD" },
  AU: { name: "Australia", currency: "AUD" },
  DE: { name: "Germany", currency: "EUR" },
  FR: { name: "France", currency: "EUR" },
  SG: { name: "Singapore", currency: "SGD" },
};

// Olostep fetches the store, not this server, but a URL that can't be a public shop is refused before any
// credit is spent.
export function storeOrigin(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(raw.trim()) ? raw.trim() : `https://${raw.trim()}`);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase();
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.username || url.password || url.port) return null;
  if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(host)) return null; // IPs and "localhost" fail here
  if (/(?:^|\.)(?:local|localhost|internal|test|example|invalid)$/.test(host)) return null;
  return `https://${host}`;
}

export const TryInput = z.object({
  url: z
    .string()
    .max(200)
    .transform((u, ctx) => {
      const origin = storeOrigin(u);
      if (!origin) ctx.addIssue({ code: "custom", message: "Enter the store's public web address, like brand.com" });
      return origin ?? "";
    }),
  country: z.string().refine((c) => c in COUNTRIES, "Pick a country from the list"),
  olostepKey: key,
  groqKey: z.union([z.literal(""), key]).optional(),
});
export type TryInput = z.infer<typeof TryInput>;

// Errors can quote what was sent; the keys never leave in one.
export function redact(message: string, secrets: (string | undefined)[]): string {
  let out = message;
  for (const s of secrets) if (s && s.length >= 8) out = out.split(s).join("[key]");
  return out.replace(/\b(?:sk|gsk|olostep)_[A-Za-z0-9_-]{8,}/g, "[key]").slice(0, 300);
}

// Plain words for the failures a visitor can fix.
export function explain(message: string): string {
  if (/\b401\b|unauthori[sz]ed|invalid api key|invalid_api_key|rejected api key/i.test(message)) return "The API key was refused. Check it and try again.";
  if (/\b402\b|insufficient (?:credits|balance)|out of credits/i.test(message)) return "The Olostep account has run out of credits.";
  if (/\b429\b|rate limit/i.test(message)) return "The API is rate-limiting this key. Wait a minute and try again.";
  return message;
}

// A few runs per address per hour. In memory, so it is per server instance: a brake, not a wall.
export class RunLimiter {
  private runs = new Map<string, number[]>();
  constructor(
    private max: number,
    private windowMs: number,
  ) {}
  allow(id: string, now = Date.now()): boolean {
    const recent = (this.runs.get(id) ?? []).filter((t) => now - t < this.windowMs);
    if (recent.length >= this.max) {
      this.runs.set(id, recent);
      return false;
    }
    recent.push(now);
    this.runs.set(id, recent);
    if (this.runs.size > 5000) this.runs.clear();
    return true;
  }
}
