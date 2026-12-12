import { createGroq } from "@ai-sdk/groq";
import { generateText, Output } from "ai";
import { z } from "zod";
import { ground, type Action, type Fact } from "./brief";

const Drafts = z.object({
  actions: z.array(z.object({ title: z.string(), why: z.string(), factIds: z.array(z.string()) })),
});

const SYSTEM =
  "You advise the merchandising manager of a Pakistani fashion brand. From the numbered facts, choose the " +
  "three most useful actions for this week, most urgent first. Each action: a short imperative title, one or " +
  "two plain sentences on why, and the ids of the facts it rests on. Use only figures written in those facts; " +
  "never calculate or invent a number. Some rivals are premium labels, so a lower price is not by itself a " +
  "problem. Where the brand is already cheaper than rivals, never advise a deeper discount or a price cut: " +
  "the opportunity there is to discount less, protect margin, or use the price in marketing. " +
  "Return exactly three actions on different topics. Prefer changes since the last scan when there are any.";

export async function advise(brand: string, facts: Fact[]): Promise<{ actions: Action[]; model: string }> {
  const model = process.env.AI_MODEL;
  if (!model || !process.env.AI_PROVIDER_KEY) throw new Error("Set AI_MODEL and AI_PROVIDER_KEY in .env");
  const groq = createGroq({ apiKey: process.env.AI_PROVIDER_KEY });

  let actions: Action[] = [];
  // A second attempt covers a draft that failed the grounding check.
  for (let attempt = 0; attempt < 2 && actions.length < 3; attempt++) {
    const { output } = await generateText({
      model: groq(model),
      system: SYSTEM,
      prompt:
        `Brand: ${brand}\n\nFacts:\n${facts.map((f) => `${f.id}. ${f.text}`).join("\n")}` +
        (attempt ? "\n\nAn earlier draft was rejected. Use only figures that appear in the facts each action cites." : ""),
      output: Output.object({ schema: Drafts }),
      maxOutputTokens: 4000,
      maxRetries: 1,
      abortSignal: AbortSignal.timeout(60_000),
    });
    const grounded = ground(output.actions, facts).slice(0, 3);
    if (grounded.length > actions.length) actions = grounded;
  }
  if (!actions.length) throw new Error("The model produced no action that matched the facts");
  return { actions, model };
}
