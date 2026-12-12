"use client";

import { useState } from "react";
import type { AskEvent, Turn } from "@/lib/agent";

type ToolStep = Extract<AskEvent, { type: "tool" }>;
type Answer = Extract<AskEvent, { type: "answer" }> & { question: string };

const TOOL_LABELS: Record<string, string> = {
  store_overview: "Looked at every store",
  price_gaps: "Compared prices",
  find_products: "Searched products",
  complaints: "Read customer complaints",
  changes: "Checked what changed",
};

const inputText = (input: unknown) =>
  Object.entries((input ?? {}) as Record<string, unknown>)
    .filter(([, v]) => v !== "" && v !== undefined)
    .map(([k, v]) => `${k}: ${String(v)}`)
    .join(", ");

export function AskOcularis({ brand, brandName, examples }: { brand: string; brandName: string; examples: string[] }) {
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [steps, setSteps] = useState<ToolStep[]>([]);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [error, setError] = useState<string | null>(null);
  // The last two answered turns, sent with the next question so follow-ups work.
  const [history, setHistory] = useState<Turn[]>([]);
  const [asked, setAsked] = useState("");

  async function submit(text: string) {
    if (busy || text.trim().length < 3) return;
    const earlier = answer ? [...history, { question: answer.question, answer: answer.text }].slice(-2) : history;
    setHistory(earlier);
    setQuestion("");
    setAsked(text);
    setBusy(true);
    setSteps([]);
    setAnswer(null);
    setError(null);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ brand, question: text, history: earlier }),
      });
      if (!res.ok || !res.body) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? "Ocularis could not start.");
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
          const event = JSON.parse(line) as AskEvent;
          if (event.type === "tool") setSteps((s) => [...s, event]);
          if (event.type === "answer") setAnswer({ ...event, question: text });
          if (event.type === "error") setError(event.message);
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ocularis could not answer.");
    } finally {
      setBusy(false);
    }
  }

  const reset = () => {
    setHistory([]);
    setAnswer(null);
    setAsked("");
    setSteps([]);
    setError(null);
  };
  const started = asked !== "" || history.length > 0;

  return (
    <section className="overflow-hidden rounded-xl border border-line-2 bg-panel" aria-labelledby="ask">
      <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2 id="ask" className="text-base font-semibold">
            Ask Ocularis
          </h2>
          <p className="mt-0.5 text-xs text-subtle">About {brandName}&apos;s prices, stock, discounts or complaints</p>
        </div>
        {started && (
          <button type="button" disabled={busy} onClick={reset} className="shrink-0 rounded-full border border-line-2 px-3 py-1 text-xs text-muted hover:text-fg disabled:opacity-50">
            New chat
          </button>
        )}
      </div>

      <div className="max-h-[52vh] space-y-4 overflow-y-auto px-5 py-5" aria-live="polite">
        {!started && (
          <div>
            <p className="text-sm leading-relaxed text-muted">
              It picks its own tools over the saved scan and shows each step. Every number in an answer must come from a tool.
            </p>
            <ul className="mt-4 space-y-2">
              {examples.map((q) => (
                <li key={q}>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void submit(q)}
                    className="w-full rounded-xl border border-line bg-canvas/40 px-3.5 py-2.5 text-left text-sm text-fg transition hover:border-accent/50 hover:bg-panel-2 disabled:opacity-60"
                  >
                    {q}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {history.map((t, i) => (
          <div key={i} className="space-y-2 opacity-70">
            <p className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-md bg-panel-3 px-3.5 py-2 text-sm text-fg">{t.question}</p>
            <p className="max-w-[92%] rounded-2xl rounded-bl-md border border-line bg-canvas/50 px-3.5 py-2 text-sm leading-relaxed">{t.answer}</p>
          </div>
        ))}

        {asked && <p className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-md bg-panel-3 px-3.5 py-2 text-sm text-fg">{asked}</p>}

        {(steps.length > 0 || (busy && !answer)) && (
          <ol className="space-y-1.5 font-mono text-[11px] text-muted">
            {steps.map((s, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="text-good" aria-hidden>
                  ✓
                </span>
                <span className="min-w-0">
                  <span className="text-fg">{TOOL_LABELS[s.name] ?? s.name}</span>
                  {inputText(s.input) && <span className="text-subtle"> ({inputText(s.input)})</span>}
                  <span className="text-subtle"> · {s.summary}</span>
                </span>
              </li>
            ))}
            {busy && !answer && (
              <li className="flex items-center gap-2.5 text-subtle">
                <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-accent" aria-hidden />
                Thinking
              </li>
            )}
          </ol>
        )}

        {error && <p className="rounded-xl border border-rival/40 bg-rival/10 px-3.5 py-2.5 text-sm text-fg">{error}</p>}

        {answer && (
          <div className="max-w-[94%] rounded-2xl rounded-bl-md border border-line-2 bg-canvas/60 px-4 py-3">
            <p className="text-[15px] leading-relaxed text-fg">{answer.text}</p>
            {answer.links.length > 0 && (
              <ul className="mt-3 space-y-1 border-t border-line pt-3 text-xs">
                {answer.links.map((l, i) => (
                  <li key={`${i}-${l.url}`} className="break-words">
                    <a href={l.url} target="_blank" rel="noreferrer" className="text-accent underline underline-offset-2">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {answer.unchecked.length > 0 ? (
              <p className="mt-3 font-mono text-[11px] text-warn">Not found in the data, treat with care: {answer.unchecked.join(", ")}</p>
            ) : (
              <p className="mt-3 font-mono text-[11px] text-subtle">
                Checked against tool results · {answer.seconds}s · 0 Olostep credits
              </p>
            )}
          </div>
        )}
      </div>

      <form
        className="flex gap-2 border-t border-line bg-canvas/40 p-3"
        onSubmit={(e) => {
          e.preventDefault();
          void submit(question);
        }}
      >
        <label htmlFor="question" className="sr-only">
          Your question
        </label>
        <input
          id="question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={300}
          placeholder={answer ? "Ask a follow-up…" : "Where are we priced above our rivals?"}
          className="min-w-0 flex-1 rounded-full border border-line-2 bg-panel px-4 py-2.5 text-sm placeholder:text-subtle focus:border-accent focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy || question.trim().length < 3}
          className="rounded-lg bg-fg px-4 py-2.5 text-sm font-medium text-white transition hover:bg-black disabled:opacity-40"
        >
          {busy ? "…" : "Ask"}
        </button>
      </form>
    </section>
  );
}
