import { DEFAULT_BRAND, isBrandId, loadBrand, readBrandJson, type Brand } from "@/lib/brands";
import { applySegments } from "@/lib/catalog";
import { brandName } from "@/lib/pains";
import {
  changeCount,
  loadPains,
  loadSnapshots,
  loadWatchList,
  makeBrief,
  previousTo,
  type RunEvent,
  type Snapshot,
} from "@/lib/run";

export const maxDuration = 60;

// At most one run every 10 seconds: each run calls the model.
let nextAllowed = 0;

// Live scanning spends Olostep credits, so only a machine with LIVE_SCAN=1 does it.
// Everywhere else (the public site) the run replays the last saved scan.
const LIVE = process.env.LIVE_SCAN === "1";

async function readStores(
  brand: Brand,
  send: (e: RunEvent) => void,
): Promise<{ now: Snapshot; previous: Snapshot | null; credits: number }> {
  if (!LIVE) {
    const t0 = Date.now();
    const { now, previous } = await loadSnapshots(brand.id);
    const products = now.stores.reduce((n, s) => n + s.items.length, 0);
    send({
      type: "step",
      label: `Read ${now.stores.length} stores`,
      detail: `Replayed the saved scan: ${products.toLocaleString("en-US")} products. Live scanning is off here, so this run spends no Olostep credits.`,
      ms: Date.now() - t0,
      credits: 0,
    });
    return { now, previous, credits: 0 };
  }

  // Imported only here: the Olostep client needs its key at import time.
  const { fetchFeed } = await import("@/lib/calls");
  const list = (await loadWatchList(brand.id)) ?? [];
  const watched = list.filter((s, i) => i === 0 || s.feed !== false);
  if (!watched.length) throw new Error('No store list. Run "npm run scout" first.');

  let credits = 0;
  const results = await Promise.all(
    watched.map(async (entry) => {
      const t0 = Date.now();
      try {
        const res = await fetchFeed(entry.url, brand.country);
        credits += res.credits ?? 0;
        send({
          type: "step",
          label: `Read ${brandName(entry.id)}`,
          detail: `${res.value.length} products${res.cached ? ", already read this hour" : ""}`,
          ms: Date.now() - t0,
          credits: res.credits ?? 0,
        });
        return { name: entry.id, url: entry.url, items: res.value };
      } catch (error) {
        console.error("run: feed failed", entry.url, error);
        send({ type: "step", label: `Skipped ${brandName(entry.id)}`, detail: "Store did not answer", ms: Date.now() - t0, credits: 0 });
        return null;
      }
    }),
  );
  const stores = results.filter((s) => s !== null);
  if (stores[0]?.url !== watched[0]!.url) throw new Error("The brand's own store could not be read");
  // Same segments as the saved scans, so prices stay comparable. New types are not sent to the model here.
  if (brand.segments === "types") applySegments(stores, (await readBrandJson<Record<string, string>>(brand.id, "segments.json")) ?? {});
  const now: Snapshot = { takenAt: new Date().toISOString(), stores };
  return { now, previous: await previousTo(brand.id, now), credits };
}

export async function POST(request: Request) {
  // Only brands with a saved folder can run; the id never reaches a path unchecked.
  const id = new URL(request.url).searchParams.get("brand") ?? DEFAULT_BRAND;
  const brand = isBrandId(id) ? await loadBrand(id).catch(() => null) : null;
  if (!brand) return Response.json({ error: "Unknown brand" }, { status: 404 });
  if (Date.now() < nextAllowed) {
    return Response.json({ error: "A run just finished. Try again in a few seconds." }, { status: 429 });
  }
  nextAllowed = Date.now() + 10_000;

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: RunEvent) => controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      try {
        const { now, previous, credits } = await readStores(brand, send);

        let t0 = Date.now();
        const changes = changeCount(now, previous);
        send({
          type: "step",
          label: "Compare prices and stock",
          detail: previous
            ? `${changes} changes since the scan of ${new Date(previous.takenAt).toUTCString().slice(5, 22)} UTC`
            : "No earlier scan to compare with",
          ms: Date.now() - t0,
          credits: 0,
        });

        t0 = Date.now();
        const pains = await loadPains(brand.id);
        send({
          type: "step",
          label: "Gather customer complaints",
          detail: pains
            ? `${pains.themes.length} complaint themes from the last radar run (${pains.credits} credits then)`
            : "No radar run yet",
          ms: Date.now() - t0,
          credits: 0,
        });

        t0 = Date.now();
        const { brief, facts } = await makeBrief(brand, now, previous, pains, credits);
        send({
          type: "step",
          label: "Write the three actions",
          detail: `${brief.model} chose from ${facts.length} computed facts; every number checked against them`,
          ms: Date.now() - t0,
          credits: 0,
        });
        send({ type: "done", brief, credits });
      } catch (error) {
        // Details stay in the server log; the page gets a plain message.
        console.error("run failed", error);
        send({ type: "error", message: "The run stopped. The brief below is still the last saved one." });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" },
  });
}
