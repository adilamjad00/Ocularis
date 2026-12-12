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

export function AskNazar({ brand, examples }: { brand: string; examples: string[] }) {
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
        throw new Error(body?.error ?? "Nazar could not start.");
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
      setError(e instanceof Error ? e.message : "Nazar could not answer.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-8 rounded-lg border border-stone-800 p-4" aria-labelledby="ask">
      <h2 id="ask" className="font-semibold">
        Ask Nazar
      </h2>
      <p className="text-sm text-stone-400">
        Ask about prices, discounts, stock or complaints. Nazar picks its own tools over the saved scan and shows each step.
      </p>
      <form
        className="mt-3 flex gap-2"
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
          placeholder={answer ? "Ask a follow-up, such as: and on another segment?" : "Where are we priced above our rivals?"}
          className="min-w-0 flex-1 rounded-md border border-stone-700 bg-stone-900 px-3 py-2 text-sm placeholder:text-stone-500 focus:border-amber-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy || question.trim().length < 3}
          className="rounded-md bg-amber-400 px-4 py-2 text-sm font-medium text-stone-950 hover:bg-amber-300 disabled:opacity-60"
        >
          {busy ? "Thinking..." : "Ask"}
        </button>
      </form>
      <div className="mt-2 flex flex-wrap gap-2">
        {examples.map((q) => (
          <button
            key={q}
            type="button"
            disabled={busy}
            onClick={() => void submit(q)}
            className="rounded-full border border-stone-700 px-3 py-1 text-xs text-stone-300 hover:border-stone-500 disabled:opacity-60"
          >
            {q}
          </button>
        ))}
      </div>

      {history.length > 0 && (
        <div className="mt-4 space-y-2 border-l-2 border-stone-800 pl-3 text-sm text-stone-400">
          {history.map((t, i) => (
            <p key={i}>
              <span className="text-stone-300">{t.question}</span> {t.answer}
            </p>
          ))}
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setHistory([]);
              setAnswer(null);
              setAsked("");
              setSteps([]);
            }}
            className="text-xs text-amber-300 underline disabled:opacity-60"
          >
            Start a new conversation
          </button>
        </div>
      )}

      {asked && <p className="mt-4 text-sm font-medium text-stone-200">{asked}</p>}

      {steps.length > 0 && (
        <ol className="mt-4 space-y-1 text-sm" aria-live="polite">
          {steps.map((s, i) => (
            <li key={i} className="flex gap-3">
              <span className="text-emerald-400" aria-hidden>
                ✓
              </span>
              <span>
                <span className="font-medium">{TOOL_LABELS[s.name] ?? s.name}</span>
                {inputText(s.input) && <span className="text-stone-500"> ({inputText(s.input)})</span>}
                <span className="text-stone-400"> · {s.summary}</span>
              </span>
            </li>
          ))}
        </ol>
      )}

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      {answer && (
        <div className="mt-4 border-t border-stone-800 pt-4" aria-live="polite">
          <p className="text-stone-100">{answer.text}</p>
          {answer.unchecked.length > 0 ? (
            <p className="mt-2 text-xs text-amber-300">
              Not found in the data, so treat with care: {answer.unchecked.join(", ")}.
            </p>
          ) : (
            <p className="mt-2 text-xs text-stone-500">
              Every figure above came from a tool result. {answer.seconds}s by {answer.model}, 0 Olostep credits.
            </p>
          )}
          {answer.links.length > 0 && (
            <ul className="mt-2 space-y-1 text-sm">
              {answer.links.map((l) => (
                <li key={l.url} className="break-words">
                  <a href={l.url} target="_blank" rel="noreferrer" className="text-amber-300 underline">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
