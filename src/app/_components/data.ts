import { listBrands, type Brand } from "@/lib/brands";
import type { Brief } from "@/lib/brief";
import { loadBrief } from "@/lib/run";

// The category each demo brand sells; brand.json doesn't hold one.
const CATEGORY: Record<string, string> = { limelight: "Fashion", colourpop: "Makeup", wearetala: "Activewear" };

export type Watched = { brand: Brand; brief: Brief; category: string };

// Every brand with a saved brief, default brand first. Figures on the marketing pages come from here.
export async function watched(): Promise<Watched[]> {
  const brands = await listBrands();
  const rows = await Promise.all(brands.map(async (brand) => ({ brand, brief: await loadBrief(brand.id) })));
  return rows
    .filter((r): r is { brand: Brand; brief: Brief } => r.brief !== null)
    .map((r) => ({ ...r, category: CATEGORY[r.brand.id] ?? "Retail" }));
}

export function totals(list: Watched[]) {
  const stores = list.reduce((n, w) => n + w.brief.stores.length, 0);
  const products = list.reduce((n, w) => n + w.brief.stores.reduce((m, s) => m + s.products, 0), 0);
  const quotes = list.reduce((n, w) => n + (w.brief.pains ?? []).reduce((m, t) => m + t.count, 0), 0);
  return { brands: list.length, stores, products, quotes };
}

export const fmt = (n: number) => n.toLocaleString("en-US");
