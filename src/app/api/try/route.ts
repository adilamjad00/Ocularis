import { withKeys } from "@/lib/keys";
import type { RunEvent } from "@/lib/run";
import { explain, redact, RunLimiter, TryInput } from "@/lib/try";

// Rival discovery alone can take half a minute; a whole run is usually one to two minutes.
export const maxDuration = 300;

// The visitor's Olostep key pays for the scan. Without their own Groq key the model calls use ours, which has a
// daily cap, so those runs are held to fewer per hour.
const withOwnModelKey = new RunLimiter(6, 3600_000);
const withOurModelKey = new RunLimiter(2, 3600_000);

const json = (status: number, message: string) => Response.json({ message }, { status, headers: { "cache-control": "no-store" } });

export async function POST(request: Request) {
  const parsed = TryInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json(400, parsed.error.issues[0]?.message ?? "Check the form and try again.");
  const { olostepKey, groqKey, ...input } = parsed.data;

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!(groqKey ? withOwnModelKey : withOurModelKey).allow(ip))
    return json(429, groqKey ? "That's a lot of runs for one hour. Try again later." : "Two runs an hour without your own Groq key. Add one to run more.");

  // Imported here: the Olostep SDK is only loaded for a real run.
  const { tryStore } = await import("@/lib/tryrun");
  const secrets = [olostepKey, groqKey];
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: RunEvent) => controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      try {
        const { brief, credits } = await withKeys({ olostep: olostepKey, groq: groqKey || undefined }, () => tryStore(input, send));
        send({ type: "done", brief, credits });
      } catch (error) {
        // Only the redacted message is logged or sent: errors can quote request details, keys included.
        const message = redact(error instanceof Error ? error.message : String(error), secrets);
        console.error("try failed:", message);
        send({ type: "error", message: explain(message) });
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" } });
}
