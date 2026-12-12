import { DEFAULT_BRAND, isBrandId, loadBrand } from "@/lib/brands";
import { toCsv } from "@/lib/csv";
import { brandName } from "@/lib/pains";
import { loadBrief } from "@/lib/run";

// The price position table as a spreadsheet: one row per segment, one column per rival.
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("brand") ?? DEFAULT_BRAND;
  const brand = isBrandId(id) ? await loadBrand(id).catch(() => null) : null;
  const brief = brand ? await loadBrief(brand.id) : null;
  if (!brand || !brief) return Response.json({ error: "Unknown brand" }, { status: 404 });
  const rivals = [...new Set(brief.position.flatMap((p) => p.rivals.map((r) => r.store)))];
  const rows = [
    [
      "segment",
      `${brand.name} (${brand.currency})`,
      "rivals median",
      "gap %",
      ...rivals.map(brandName),
    ],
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
      "content-disposition": `attachment; filename="Ocularis-prices-${brief.brand}-${day}.csv"`,
    },
  });
}
