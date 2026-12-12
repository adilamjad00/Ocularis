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
    <section className="rounded-xl border border-line bg-panel p-5" aria-labelledby="run">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 id="run" className="text-base font-semibold">
            Watch it work
          </h2>
          <p className="text-xs text-subtle">Read stores, compare, gather complaints, write actions</p>
        </div>
        <button
          type="button"
          onClick={run}
          disabled={running}
          className="shrink-0 rounded-lg bg-fg px-4 py-2 text-sm font-medium text-white transition hover:bg-black disabled:opacity-60"
        >
          {running ? "Running…" : "Run now"}
        </button>
      </div>

      {(steps.length > 0 || running) && (
        <ol className="relative mt-5 space-y-4 border-l border-line-2 pl-5" aria-live="polite">
          {steps.map((s, i) => (
            <li key={i} className="relative">
              <span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full bg-good ring-4 ring-panel" aria-hidden />
              <p className="text-sm text-fg">{s.label}</p>
              <p className="font-mono text-[11px] text-subtle tabular-nums">
                {(s.ms / 1000).toFixed(1)}s · {s.credits} credits
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{s.detail}</p>
            </li>
          ))}
          {running && (
            <li className="relative">
              <span className="absolute -left-[25px] top-1 h-2.5 w-2.5 animate-pulse rounded-full bg-accent ring-4 ring-panel" aria-hidden />
              <p className="text-sm text-subtle">Working…</p>
            </li>
          )}
        </ol>
      )}

      {error && <p className="mt-4 rounded-xl border border-rival/40 bg-rival/10 px-3.5 py-2.5 text-sm">{error}</p>}

      {actions && (
        <div className="mt-5 border-t border-line pt-4">
          <p className="font-mono text-[11px] text-subtle">Fresh actions from this run · {credits} Olostep credits</p>
          <ol className="mt-3 space-y-3">
            {actions.map((a, i) => (
              <li key={a.title} className="flex gap-3">
                <span className="text-base font-semibold text-accent">{i + 1}</span>
                <div>
                  <p className="text-sm font-medium text-fg">{a.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">{a.why}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
