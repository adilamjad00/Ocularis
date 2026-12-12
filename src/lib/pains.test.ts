import assert from "node:assert/strict";
import { test } from "node:test";
import { pageBrand, snippetsOf, themesOf } from "./pains";

const long = (s: string) => `${s} — ordered online, waited three weeks and nobody answered my emails at all.`;

test("splits pages into clean, unique snippets", () => {
  const text = [
    "# Reviews",
    `**${long("Terrible")}** [read more](https://x.com/r/1)`,
    long("Terrible"),
    "[Home](/) [Sale](/sale) [Women](/women) [Men](/men) and lots of navigation text here to pass length",
    "short",
  ].join("\n");
  const snippets = snippetsOf([{ url: "https://a.com", title: "A", text }]);
  assert.deepEqual(snippets, [{ id: "s1", url: "https://a.com", text: `${long("Terrible")} read more` }]);
});

test("drops the same review split differently on another page", () => {
  const review = "I was told delivery would be within one week. After one week the courier said they could not deliver.";
  const snippets = snippetsOf([
    { url: "https://a.com", title: "", text: `I ordered dresses worth Rs. 35,000. ${review}` },
    { url: "https://b.com", title: "", text: review },
  ]);
  assert.equal(snippets.length, 1);
});

test("pages take turns before the cap", () => {
  const page = (url: string) => ({ url, title: "", text: Array.from({ length: 5 }, (_, i) => long(`${url} ${i}`)).join("\n") });
  const snippets = snippetsOf([page("a"), page("b")], 25, 4);
  assert.deepEqual(snippets.map((s) => s.url), ["a", "b", "a", "b"]);
});

test("strips review-site headers and dates", () => {
  const text =
    "Review of LIMELIGHT RE RehnaGul 2 reviews GB 16 hours ago Refund I placed an order and nobody replied to me after that.\n" +
    "Customer service is zero and my order still has not arrived after weeks. December 3, 2026 Unprompted review";
  assert.deepEqual(
    snippetsOf([{ url: "u", title: "", text }]).map((s) => s.text),
    [
      "Refund I placed an order and nobody replied to me after that.",
      "Customer service is zero and my order still has not arrived after weeks.",
    ],
  );
});

test("caps snippets per page", () => {
  const text = Array.from({ length: 10 }, (_, i) => long(`Complaint ${i}`)).join("\n");
  assert.equal(snippetsOf([{ url: "u", title: "", text }], 3).length, 3);
});

test("builds themes only from valid labels", () => {
  const snippets = ["s1", "s2", "s3", "s4"].map((id, i) => ({ id, url: `https://site${i % 2}.com`, text: id }));
  const themes = themesOf(
    snippets,
    [
      { id: "s1", brand: "limelight", category: "refunds and exchanges" },
      { id: "s2", brand: "limelight", category: "refunds and exchanges" },
      { id: "s2", brand: "limelight", category: "refunds and exchanges" }, // repeated id counts once
      { id: "s3", brand: "limelight", category: "made up" },
      { id: "s4", brand: "unknown brand", category: "customer service" },
      { id: "s9", brand: "limelight", category: "customer service" },
    ],
    ["limelight"],
  );
  assert.equal(themes.length, 1);
  assert.deepEqual([themes[0]!.count, themes[0]!.pages], [2, 2]);
});

test("a review page about one store cannot be counted against another", () => {
  const stores = [
    { id: "limelight", url: "https://www.limelight.pk" },
    { id: "beechtree", url: "https://beechtree.pk" },
  ];
  assert.equal(pageBrand("https://ca.trustpilot.com/review/beechtree.pk", stores), "beechtree");
  assert.equal(pageBrand("https://www.trustpilot.com/users/123", stores), null);
  const snippets = [1, 2].map((i) => ({ id: `s${i}`, url: "https://ca.trustpilot.com/review/beechtree.pk", text: "x" }));
  const labels = snippets.map((s) => ({ id: s.id, brand: "limelight", category: "customer service" }));
  assert.deepEqual(themesOf(snippets, labels, ["limelight", "beechtree"], (u) => pageBrand(u, stores)), []);
});
