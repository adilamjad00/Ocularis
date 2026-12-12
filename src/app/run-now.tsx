"use client";

import { useState } from "react";
import type { Action } from "@/lib/brief";
import type { RunEvent } from "@/lib/run";

type Step = Extract<RunEvent, { type: "step" }>;

export function RunNow({ brand }: { brand: string }) {
  const [running, setRunning] = useState(false);
  const [steps, setSteps] = useState<Step[]>([]);
  const [actions, setActions] = useState<Action[] | null>(null);
  const [credits, setCredits] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setRunning(true);
    setSteps([]);
    setActions(null);
    setCredits(null);
    setError(null);
    try {
      const res = await fetch(`/api/run?brand=${encodeURIComponent(brand)}`, { method: "POST" });
      if (!res.ok || !res.body) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? "The run could not start.");
      }
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines.filter(Boolean)) {
          const event = JSON.parse(line) as RunEvent;
          if (event.type === "step") setSteps((s) => [...s, event]);
          if (event.type === "done") {
            setActions(event.brief.actions);
            setCredits(event.credits);
          }
          if (event.type === "error") setError(event.message);
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "The run failed.");
    } finally {
      setRunning(false);
    }
  }

  return (
    <section className="mt-8 rounded-lg border border-stone-800 p-4" aria-labelledby="run">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="run" className="font-semibold">
            Watch the agent work
          </h2>
          <p className="text-sm text-stone-400">Reads the stores, compares, gathers complaints and writes fresh actions.</p>
        </div>
        <button
          type="button"
          onClick={run}
          disabled={running}
          className="rounded-md bg-amber-400 px-4 py-2 font-medium text-stone-950 hover:bg-amber-300 disabled:opacity-60"
        >
          {running ? "Running..." : "Run now"}
        </button>
      </div>

      {steps.length > 0 && (
        <ol className="mt-4 space-y-2 text-sm" aria-live="polite">
          {steps.map((s, i) => (
            <li key={i} className="flex gap-3">
              <span className="text-emerald-400" aria-hidden>
                ✓
              </span>
              <div className="min-w-0">
                <span className="font-medium">{s.label}</span>
                <span className="text-stone-500 tabular-nums">
                  {" "}
                  · {(s.ms / 1000).toFixed(1)}s · {s.credits} credits
                </span>
                <p className="text-stone-400">{s.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      )}

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      {actions && (
        <div className="mt-4 border-t border-stone-800 pt-4">
          <p className="text-sm text-stone-400">
            Fresh actions from this run · {credits} Olostep credits used
          </p>
          <ol className="mt-2 list-decimal space-y-2 pl-5">
            {actions.map((a) => (
              <li key={a.title}>
                <span className="font-medium">{a.title}</span>
                <p className="text-sm text-stone-300">{a.why}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
