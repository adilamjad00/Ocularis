import { z } from "zod";

// The model may omit a field or send 0 or "" for "not shown". All of those mean null.
const optional = <T extends z.ZodType>(type: T) =>
  z.preprocess((v) => (v === undefined || v === 0 || v === "" ? null : v), type.nullable());

export const Product = z.object({
  name: z.string().min(1),
  price: z.number().positive(),
  sale_price: optional(z.number().positive()),
  currency: optional(z.string()),
  in_stock: z.preprocess((v) => v ?? null, z.boolean().nullable()),
});
export type Product = z.infer<typeof Product>;

// Hand-written because Olostep accepts only one plain "type" per field: no anyOf, no type arrays.
export const PRODUCT_SCHEMA = {
  type: "object",
  properties: {
    name: { type: "string" },
    price: { type: "number" },
    sale_price: { type: "number" },
    currency: { type: "string" },
    in_stock: { type: "boolean" },
  },
  required: ["name", "price"],
};

// Olostep's proxy locations. Stores such as Khaadi pick currency by visitor location, so scrape from the
// brand's own country when Olostep has it. It has no "PK"; "SG" got Khaadi's PKR store.
const LOCATIONS = ["IT", "US", "CA", "IN", "RU", "GB", "JP", "MX", "AU", "ID", "UA", "MY", "PH", "SG", "KR", "TW", "TH"];
export const scrapeLocation = (country: string) => (LOCATIONS.includes(country) ? country : "SG");

export const PRODUCT_PROMPT =
  "Extract the main product on this page. price is the regular price as a plain number. " +
  "sale_price is the discounted price; omit it if there is no discount. " +
  "Omit any field the page does not show. Never invent a value.";

export function parseJson(raw: unknown): unknown {
  if (typeof raw !== "string") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// The model output is untrusted: return null unless it matches the schema.
export function parseProduct(raw: unknown): Product | null {
  return Product.safeParse(parseJson(raw)).data ?? null;
}

// Shopify, WooCommerce and Salesforce Commerce product page shapes.
export function isProductUrl(url: string): boolean {
  const { pathname } = new URL(url);
  return /\/products?\/[^/]+/.test(pathname) || /\/[^/]*\d[^/]*\.html$/.test(pathname);
}
