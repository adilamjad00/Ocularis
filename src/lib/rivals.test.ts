import assert from "node:assert/strict";
import { test } from "node:test";
import { parseRivals } from "./rivals";

const own = "https://www.limelight.pk";

test("cleans a rival list", () => {
  const raw = JSON.stringify({
    rivals: [
      { name: "Khaadi", website: "https://pk.khaadi.com/sale", why: "lawn" },
      { name: "Khaadi again", website: "khaadi.com" },
      { name: "Limelight", website: "https://limelight.pk" },
      { name: "Beechtree", website: "NOT_FOUND", why: "NOT_FOUND" },
      { name: "NOT_FOUND", website: "https://x.pk" },
    ],
  });
  assert.deepEqual(parseRivals(raw, own), [
    { name: "Khaadi", url: "https://pk.khaadi.com", why: "lawn" },
    { name: "Beechtree", url: null, why: null },
  ]);
});

test("returns nothing for junk", () => {
  assert.deepEqual(parseRivals("sorry, I cannot help", own), []);
  assert.deepEqual(parseRivals({ rivals: "Khaadi" }, own), []);
});
