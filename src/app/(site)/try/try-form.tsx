"use client";

import { useEffect, useState } from "react";
import type { Brief } from "@/lib/brief";
import type { RunEvent } from "@/lib/run";
import { COUNTRIES } from "@/lib/try";
import { BriefBody } from "../../brief/brief-body";

type Step = Extract<RunEvent, { type: "step" }>;
type Result = { brief: Brief; credits: number };

// The last result survives a reload in this tab. Keys are never stored anywhere.
const SAVED = "ocularis-try-result";

const field = "mt-1.5 w-full rounded-lg border border-line-2 bg-white px-3 py-2 text-sm text-fg outline-none focus:border-brand";

export function TryForm() {
  const [url, setUrl] = useState("");
  const [country, setCountry] = useState("US");
  const [olostepKey, setOlostepKey] = useState("");
  const [groqKey, setGroqKey] = useState("");
  const [running, setRunning] = useState(false);
  const [steps, setSteps] = useState<Step[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    const saved = sessionStorage.getItem(SAVED);
    // Read after hydration, so the server and the first client render agree.
    if (saved) setResult(JSON.parse(saved) as Result);
  }, []);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    setRunning(true);
    setSteps([]);
    setError(null);
    setResult(null);
    sessionStorage.removeItem(SAVED);
    try {
      const res = await fetch("/api/try", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url, country, olostepKey, groqKey }),
      });
      if (!res.ok || !res.body) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.message ?? "The run could not start.");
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
          if (event.type === "error") setError(event.message);
          if (event.type === "done") {
            const next = { brief: event.brief, credits: event.credits };
            setResult(next);
            sessionStorage.setItem(SAVED, JSON.stringify(next));
          }
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "The run failed.");
    } finally {
      setRunning(false);
    }
  }

  function download() {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result.brief, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${result.brief.brand}-brief.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const spent = steps.reduce((n, s) => n + s.credits, 0);

  return (
    <div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <form onSubmit={run} className="rounded-xl border border-line bg-panel p-6 shadow-sm sm:p-8" aria-describedby="try-cost">
          <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_200px]">
            <label className="block text-sm font-medium">
              Your store
              <input
                className={field}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="brand.com"
                inputMode="url"
                autoComplete="url"
                required
                maxLength={200}
              />
            </label>
            <label className="block text-sm font-medium">
              Where you sell
              <select className={field} value={country} onChange={(e) => setCountry(e.target.value)}>
                {Object.entries(COUNTRIES).map(([code, c]) => (
                  <option key={code} value={code}>
                    {c.name} · {c.currency}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="mt-5 block text-sm font-medium">
            Olostep API key
            <input
              className={`${field} font-mono`}
              type="password"
              value={olostepKey}
              onChange={(e) => setOlostepKey(e.target.value)}
              autoComplete="off"
              spellCheck={false}
              required
              maxLength={200}
            />
            <span className="mt-1.5 block text-xs font-normal text-subtle">
              From your{" "}
              <a href="https://www.olostep.com" target="_blank" rel="noreferrer" className="text-accent underline underline-offset-2">
                Olostep dashboard
              </a>
              . Your credits pay for this run.
            </span>
          </label>
          <label className="mt-5 block text-sm font-medium">
            Groq API key <span className="font-normal text-subtle">(optional)</span>
            <input
              className={`${field} font-mono`}
              type="password"
              value={groqKey}
              onChange={(e) => setGroqKey(e.target.value)}
              autoComplete="off"
              spellCheck={false}
              maxLength={200}
            />
            <span className="mt-1.5 block text-xs font-normal text-subtle">
              Without one, the model runs on ours, limited to two runs an hour.
            </span>
          </label>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={running}
              className="rounded-lg bg-fg px-5 py-2.5 text-sm font-medium text-white transition hover:bg-black disabled:opacity-60"
            >
              {running ? "Watching your market…" : "Write my brief"}
            </button>
            <p className="text-xs text-subtle">Takes two to three minutes. Keys are used for this run only, never stored.</p>
          </div>
        </form>

        <aside id="try-cost" className="rounded-xl border border-line bg-panel-2 p-6 text-sm">
          <h2 className="font-semibold">What it spends</h2>
          <dl className="mt-4 space-y-2.5 tabular-nums">
            {[
              ["Read your store", "1"],
              ["Learn what you sell", "10"],
              ["Find your rivals", "20"],
              ["Read each rival", "1 each"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-muted">{k}</dt>
                <dd className="font-mono text-xs">{v}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 border-t border-line pt-2.5 font-medium">
              <dt>Usually</dt>
              <dd className="font-mono text-xs">about 40 credits</dd>
            </div>
          </dl>
          <p className="mt-5 text-xs leading-relaxed text-muted">
            Works with Shopify stores, which publish a product feed. If yours has none the run stops after the first
            credit. Complaint search is left out here to keep the cost down.
          </p>
        </aside>
      </div>

      {(steps.length > 0 || running || error) && (
        <section className="mt-8 rounded-xl border border-line bg-panel p-6" aria-live="polite" aria-label="Progress">
          <ol className="relative space-y-4 border-l border-line-2 pl-5">
            {steps.map((s, i) => (
              <li key={i} className="relative">
                <span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full bg-good ring-4 ring-panel" aria-hidden />
                <p className="text-sm text-fg">
                  {s.label}{" "}
                  <span className="font-mono text-[11px] text-subtle tabular-nums">
                    {(s.ms / 1000).toFixed(1)}s · {s.credits} credits
                  </span>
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
          {error && (
            <p className="mt-5 rounded-lg border border-rival/40 bg-rival/10 px-3.5 py-2.5 text-sm">
              {error}
              {spent > 0 && <span className="text-muted"> This run used {spent} credits before it stopped.</span>}
            </p>
          )}
        </section>
      )}

      {result && (
        <section className="mt-12" aria-label="Your brief">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
            <div>
              <p className="text-[13px] font-medium text-accent">
                {result.brief.market} · {result.brief.currency} · {result.credits} Olostep credits
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em]">{result.brief.brandName} morning brief</h2>
              <p className="mt-2 text-sm text-muted">
                First scan, so there is nothing to compare with yet. Kept in this tab only.
              </p>
            </div>
            <button type="button" onClick={download} className="rounded-lg border border-line-2 px-3 py-1.5 text-sm hover:bg-panel-2">
              Download JSON
            </button>
          </div>
          <div className="mt-8 space-y-12">
            <BriefBody brief={result.brief} ownId={result.brief.brand} ownName={result.brief.brandName} />
          </div>
        </section>
      )}
    </div>
  );
}
