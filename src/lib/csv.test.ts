import assert from "node:assert/strict";
import { test } from "node:test";
import { toCsv } from "./csv";

test("quotes, escapes and defuses formulas", () => {
  assert.equal(toCsv([["a,b", 'say "hi"', 3, "=HYPERLINK()", -5]]), '"a,b","say ""hi""",3,\'=HYPERLINK(),-5\r\n');
});
