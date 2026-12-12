import assert from "node:assert/strict";
import { test } from "node:test";
import { isProductUrl, parseProduct } from "./product";

const good = { name: "Lawn 3pc", price: 4990, sale_price: null, currency: "PKR", in_stock: true };

test("parses an extract given as object or JSON string", () => {
  assert.deepEqual(parseProduct(good), good);
  assert.deepEqual(parseProduct(JSON.stringify(good)), good);
});

test("treats omitted, zero and empty optional fields as null", () => {
  assert.deepEqual(parseProduct({ name: "Lawn 3pc", price: 4990, sale_price: 0, currency: "" }), {
    name: "Lawn 3pc",
    price: 4990,
    sale_price: null,
    currency: null,
    in_stock: null,
  });
});

test("rejects junk instead of guessing", () => {
  assert.equal(parseProduct("not json"), null);
  assert.equal(parseProduct(undefined), null);
  assert.equal(parseProduct({ ...good, price: "Rs. 4,990" }), null);
  assert.equal(parseProduct({ ...good, price: 0 }), null);
});

test("tells product pages from listing pages", () => {
  assert.ok(isProductUrl("https://x.pk/products/lawn-3pc"));
  assert.ok(isProductUrl("https://x.pk/collections/new/products/lawn-3pc"));
  assert.ok(isProductUrl("https://x.pk/women/ABC-1234.html"));
  assert.ok(!isProductUrl("https://x.pk/collections/sale"));
  assert.ok(!isProductUrl("https://x.pk/about-us.html"));
});
