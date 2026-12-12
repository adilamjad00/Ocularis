import assert from "node:assert/strict";
import { test } from "node:test";
import { changes, complaints, findProducts, linksIn, priceGaps, storeOverview, unsupportedNumbers, type AskData } from "./ask";
import type { Item } from "./catalog";

const item = (id: number, segment: string, price: number, was: number | null = null, available = true): Item => ({
  id,
  title: `${segment} ${id}`,
  url: `https://shop.example/products/${id}`,
  segment,
  price,
  was,
  available,
});

const data: AskData = {
  brand: { id: "own", name: "Own Co", url: "https://own.example", country: "US", currency: "USD", market: "United States", segments: "types" },
  stores: [
    { name: "own", url: "https://own.example", items: [1, 2, 3].map((i) => item(i, "lipstick", 10 + i)) },
    {
      name: "rival",
      url: "https://rival.example",
      items: [item(4, "lipstick", 20, 30), item(5, "lipstick", 22), item(8, "lipstick", 22), item(6, "lipstick", 24, null, false), item(7, "blush", 9, 12)],
    },
  ],
  previous: null,
  themes: [
    { brand: "rival", category: "late or missing delivery", count: 3, pages: 2, quotes: [{ id: "a", url: "https://reddit.com/r/x", text: "Never arrived" }] },
  ],
};

test("price gaps compare the brand with its rivals", () => {
  const [lipstick] = priceGaps(data, "lipstick");
  assert.equal(lipstick?.ownMedian, 12);
  assert.equal(lipstick?.rivalsMedian, 22);
});

test("finds products by store name, segment and sort", () => {
  const res = findProducts(data, { store: "Rival", sort: "deepest_discount", inStockOnly: true, limit: 5 });
  const products = "products" in res ? (res.products ?? []) : [];
  // 33% off beats 25% off.
  assert.deepEqual(products.map((p) => p.title), ["lipstick 4", "blush 7"]);
  const missing = findProducts(data, { store: "nobody", sort: "cheapest", inStockOnly: false, limit: 5 });
  assert.ok("error" in missing);
});

test("the store overview marks the brand apart from its rivals", () => {
  const overview = storeOverview(data);
  assert.equal(overview.ourBrand?.store, "Own Co");
  assert.deepEqual(overview.rivals.map((r) => r.id), ["rival"]);
});

test("complaints and changes filter by store", () => {
  assert.equal(complaints(data, "own").length, 0);
  assert.equal(complaints(data, "rival")[0]?.complaints, 3);
  assert.ok("note" in changes(data));
});

test("flags figures in an answer that no tool returned", () => {
  const outputs = [priceGaps(data)];
  assert.deepEqual(unsupportedNumbers("Own Co sells lipstick at 12 against 22.", outputs, "lipstick?"), []);
  assert.deepEqual(unsupportedNumbers("Cut the price by 15% to 12.", outputs, "lipstick?"), ["15"]);
});

test("only https links that tools returned are shown", () => {
  const links = linksIn([{ products: [{ store: "Rival", title: "lipstick 4", url: "https://shop.example/products/4" }] }, { url: "javascript:alert(1)" }]);
  assert.deepEqual(links, [{ label: "Rival lipstick 4", url: "https://shop.example/products/4" }]);
});
