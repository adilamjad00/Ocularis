import { z } from "zod";
import { ask, type AskEvent } from "@/lib/agent";
import { isBrandId, loadBrand } from "@/lib/brands";
import { loadPains, loadSnapshots } from "@/lib/run";

export const maxDuration = 60;

// Each question calls the model several times; one at a time per server, every 5 seconds at most.
let nextAllowed = 0;

const Body = z.object({
  brand: z.string().refine(isBrandId),
  question: z.string().trim().min(3).max(300),
  history: z
    .array(z.object({ question: z.string().max(300), answer: z.string().max(1_000) }))
    .max(2)
    .default([]),
});

export async function POST(request: Request) {
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Ask a question of 3 to 300 characters." }, { status: 400 });
  const brand = await loadBrand(body.data.brand).catch(() => null);
  if (!brand) return Response.json({ error: "Unknown brand" }, { status: 404 });
  if (Date.now() < nextAllowed) {
    return Response.json({ error: "Ocularis is answering another question. Try again in a few seconds." }, { status: 429 });
  }
  nextAllowed = Date.now() + 5_000;

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: AskEvent) => controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      try {
        const { now, previous } = await loadSnapshots(brand.id);
        const pains = await loadPains(brand.id);
        await ask(
          { brand, stores: now.stores, previous: previous?.stores ?? null, themes: pains?.themes ?? [] },
          body.data.question,
          send,
          body.data.history,
        );
      } catch (error) {
        // Details stay in the server log; the page gets a plain message.
        console.error("ask failed", error);
        send({ type: "error", message: "Ocularis could not answer that. Try again or rephrase." });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" },
  });
}
