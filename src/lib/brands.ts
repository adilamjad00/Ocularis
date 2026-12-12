import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

// Each watched brand lives in data/brands/<id>/: brand.json, stores.json, snapshots/, pains.json, brief.json.
export type Brand = {
  id: string;
  name: string;
  url: string;
  country: string; // ISO 3166 code: which store and prices Shopify serves
  currency: string; // ISO 4217 code for display
  market: string; // country name for prompts and the page
  // "titles": fashion rules on product titles (built for Pakistani fashion).
  // "types": the model groups each store's product types; works for any category.
  segments: "titles" | "types";
};

export const DEFAULT_BRAND = "limelight";
const ROOT = path.join(process.cwd(), "data", "brands");

// Ids come from URLs and requests: only plain names, so no path can escape data/brands.
export const isBrandId = (id: unknown): id is string => typeof id === "string" && /^[a-z0-9-]{1,40}$/.test(id);

export function brandPath(id: string, ...parts: string[]) {
  if (!isBrandId(id)) throw new Error(`Invalid brand id: ${String(id).slice(0, 40)}`);
  return path.join(ROOT, id, ...parts);
}

export async function readBrandJson<T>(id: string, ...parts: string[]): Promise<T | null> {
  try {
    return JSON.parse(await readFile(brandPath(id, ...parts), "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function writeBrandJson(id: string, file: string, value: unknown) {
  const target = brandPath(id, file);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, JSON.stringify(value, null, 2));
}

export async function loadBrand(id: string): Promise<Brand> {
  const brand = await readBrandJson<Brand>(id, "brand.json");
  if (!brand) throw new Error(`Unknown brand "${id}". Run "npm run scout" for it first.`);
  return brand;
}

export async function listBrands(): Promise<Brand[]> {
  const ids = await readdir(ROOT).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return [] as string[];
    throw error;
  });
  const brands = await Promise.all(ids.filter(isBrandId).map((id) => readBrandJson<Brand>(id, "brand.json")));
  return brands
    .filter((b): b is Brand => b !== null)
    .sort((a, b) => (a.id === DEFAULT_BRAND ? -1 : b.id === DEFAULT_BRAND ? 1 : a.name.localeCompare(b.name)));
}

// Script argument or the default brand.
export const brandArg = (arg: string | undefined) => {
  const id = arg ?? DEFAULT_BRAND;
  if (!isBrandId(id)) throw new Error(`Invalid brand id "${id}"`);
  return id;
};
