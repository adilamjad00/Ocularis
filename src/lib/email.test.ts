import assert from "node:assert/strict";
import { test } from "node:test";
import type { Brand } from "./brands";
import type { Brief } from "./brief";
import { briefEmail } from "./email";

const brand: Brand = { id: "own", name: "Own Co", url: "https://own.example", country: "GB", currency: "GBP", market: "United Kingdom", segments: "types" };
const brief = {
  stores: [{ name: "own" }],
  actions: [
    {
      title: "Restock hoodies",
      why: "Rivals sold out 12.",
      facts: [
        {
          id: "f1",
          text: "Rival sold out 12 hoodies.",
          links: [
            { label: 'Rival: <img src=x onerror="alert(1)">', url: "https://rival.example/p/1" },
            { label: "Bad link", url: "javascript:alert(1)" },
          ],
        },
      ],
    },
  ],
} as unknown as Brief;

test("the email escapes scraped text and drops unsafe links", () => {
  const { subject, html, text } = briefEmail(brand, brief, "https://Ocularis.example/");
  assert.equal(subject, "Own Co morning brief: Restock hoodies");
  assert.ok(!html.includes("<img"));
  assert.ok(html.includes("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;"));
  assert.ok(!html.includes("javascript:"));
  assert.ok(html.includes('href="https://Ocularis.example/brief/own"'));
  assert.ok(text.includes("1. Restock hoodies"));
});
