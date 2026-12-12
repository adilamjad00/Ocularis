import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Brief } from "@/lib/brief";
import { toCsv } from "@/lib/csv";
import { brandName } from "@/lib/pains";

// The price position table as a spreadsheet: one row per segment, one column per rival.
export async function GET() {
  const brief: Brief = JSON.parse(await readFile(path.join(process.cwd(), "data", "brief.json"), "utf8"));
  const rivals = [...new Set(brief.position.flatMap((p) => p.rivals.map((r) => r.store)))];
  const rows = [
    ["segment", brandName(brief.brand), "rivals median", "gap %", ...rivals.map(brandName)],
    ...brief.position.map((p) => [
      p.segment,
      p.mine,
      p.market,
      p.gapPct,
      ...rivals.map((r) => p.rivals.find((x) => x.store === r)?.price ?? ""),
    ]),
  ];
  const day = brief.snapshotAt.slice(0, 10);
  return new Response(toCsv(rows), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="nazar-prices-${brief.brand}-${day}.csv"`,
    },
  });
}
