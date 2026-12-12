import assert from "node:assert/strict";
import { test } from "node:test";
import { explain, redact, RunLimiter, storeOrigin, TryInput } from "./try";

test("store addresses become an https origin", () => {
  assert.equal(storeOrigin("colourpop.com"), "https://colourpop.com");
  assert.equal(storeOrigin("https://www.Limelight.pk/collections/sale?x=1"), "https://www.limelight.pk");
  assert.equal(storeOrigin("http://shop.brand.co.uk"), "https://shop.brand.co.uk");
});

test("addresses that can't be a public shop are refused", () => {
  for (const bad of ["localhost", "http://127.0.0.1", "https://10.0.0.5", "ftp://brand.com", "https://user:pw@brand.com",
    "https://brand.com:8080", "https://intranet.local", "brand", "", "javascript:alert(1)"]) {
    assert.equal(storeOrigin(bad), null, bad);
  }
});

test("a valid request parses, an odd key does not", () => {
  const ok = TryInput.safeParse({ url: "colourpop.com", country: "US", olostepKey: "olostep_abc12345", groqKey: "" });
  assert.ok(ok.success);
  assert.equal(ok.data.url, "https://colourpop.com");
  assert.equal(TryInput.safeParse({ url: "colourpop.com", country: "US", olostepKey: "has space in it" }).success, false);
  assert.equal(TryInput.safeParse({ url: "colourpop.com", country: "ZZ", olostepKey: "olostep_abc12345" }).success, false);
  assert.equal(TryInput.safeParse({ url: "localhost", country: "US", olostepKey: "olostep_abc12345" }).success, false);
});

test("keys never appear in an error", () => {
  const msg = redact("Request with key olostep_SECRET123 failed; groq gsk_abcdefgh12 too", ["olostep_SECRET123"]);
  assert.ok(!msg.includes("SECRET123"));
  assert.ok(!msg.includes("gsk_abcdefgh12"));
  assert.match(explain("HTTP 401 Unauthorized"), /key was refused/);
  assert.match(explain("The Olostep API rejected API key [*****0000] as invalid."), /key was refused/);
});

test("the limiter allows a few runs per window", () => {
  const limit = new RunLimiter(2, 1000);
  assert.ok(limit.allow("a", 0));
  assert.ok(limit.allow("a", 10));
  assert.equal(limit.allow("a", 20), false);
  assert.ok(limit.allow("b", 20));
  assert.ok(limit.allow("a", 1500));
});
