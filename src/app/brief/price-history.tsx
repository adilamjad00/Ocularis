"use client";

import { useState } from "react";
import type { Brief } from "@/lib/brief";

type Series = NonNullable<Brief["history"]>[number];

// Validated for the page's white surface (#ffffff); revalidated after the light redesign: blue for the brand, orange for the rivals' median.
const OWN = "#338ced";
const RIVALS = "#e76624";
const W = 260;
const H = 120;
const PAD = { top: 10, right: 44, bottom: 20, left: 8 };

const num = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: n >= 1000 ? 0 : 2 });
const time = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Karachi" }).format(
    new Date(iso),
  );

function Panel({ series, currency }: { series: Series; currency: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const { points } = series;
  const times = points.map((p) => Date.parse(p.at));
  const values = points.flatMap((p) => [p.mine, p.market]);
  const [t0, t1] = [Math.min(...times), Math.max(...times)];
  const [lo, hi] = [Math.min(...values), Math.max(...values)];
  const span = hi - lo || hi * 0.1 || 1;
  const x = (t: number) => PAD.left + ((t - t0) / (t1 - t0 || 1)) * (W - PAD.left - PAD.right);
  const y = (v: number) => PAD.top + (1 - (v - (lo - span * 0.15)) / (span * 1.3)) * (H - PAD.top - PAD.bottom);
  const path = (key: "mine" | "market") => points.map((p, i) => `${i ? "L" : "M"}${x(times[i]!)},${y(p[key])}`).join(" ");
  const last = points.at(-1)!;
  const active = hover === null ? null : points[hover]!;

  // The crosshair snaps to the nearest scan.
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    let best = 0;
    times.forEach((t, i) => {
      if (Math.abs(x(t) - px) < Math.abs(x(times[best]!) - px)) best = i;
    });
    setHover(best);
  };

  return (
    <figure className="rounded-lg border border-line bg-panel p-4">
      <figcaption className="flex items-baseline justify-between text-sm">
        <span className="text-fg">{series.segment}</span>
        <span className="font-mono text-[11px] text-subtle tabular-nums">
          {active ? `${time(active.at)}: ${num(active.mine)} vs ${num(active.market)} ${currency}` : `${points.length} scans`}
        </span>
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-1 w-full touch-none"
        role="img"
        aria-label={`${series.segment}: brand median ${num(last.mine)}, rivals' median ${num(last.market)} ${currency} at the latest scan`}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        <line x1={PAD.left} x2={W - PAD.right} y1={H - PAD.bottom} y2={H - PAD.bottom} stroke="#d9d9df" strokeWidth={1} />
        {active && (
          <line x1={x(Date.parse(active.at))} x2={x(Date.parse(active.at))} y1={PAD.top} y2={H - PAD.bottom} stroke="#8a8a96" strokeWidth={1} />
        )}
        {(["market", "mine"] as const).map((key) => (
          <g key={key}>
            <path d={path(key)} fill="none" stroke={key === "mine" ? OWN : RIVALS} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            {points.map((p, i) => (
              <circle
                key={p.at}
                cx={x(times[i]!)}
                cy={y(p[key])}
                r={hover === i ? 5 : 4}
                fill={key === "mine" ? OWN : RIVALS}
                stroke="#ffffff"
                strokeWidth={2}
              />
            ))}
            <text x={W - PAD.right + 6} y={y(last[key]) + 4} className="fill-muted font-mono text-[10px] tabular-nums">
              {num(last[key])}
            </text>
          </g>
        ))}
        <text x={PAD.left} y={H - 4} className="fill-subtle font-mono text-[9px]">
          {time(points[0]!.at)}
        </text>
        <text x={W - PAD.right} y={H - 4} textAnchor="end" className="fill-subtle font-mono text-[9px]">
          {time(last.at)}
        </text>
      </svg>
    </figure>
  );
}

export function PriceHistory({ history, brandName, currency }: { history: Series[]; brandName: string; currency: string }) {
  const drawn = history.filter((s) => s.points.length >= 2).slice(0, 6);
  return (
    <section aria-labelledby="history">
      <h2 id="history" className="text-lg font-semibold tracking-tight">
        Price history
      </h2>
      {drawn.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-line-2 p-5 text-sm text-muted">
          One scan so far. Each daily scan adds a point here: {brandName}&apos;s median price per segment against its rivals&apos;.
        </p>
      ) : (
        <>
          <p className="mt-2 text-sm text-muted">
            Median in-stock price per segment at each scan, in {currency}. Each panel has its own scale.
          </p>
          <ul className="mt-4 flex gap-5 text-xs text-muted" aria-label="Legend">
            <li className="flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-4 rounded" style={{ background: OWN }} aria-hidden />
              {brandName}
            </li>
            <li className="flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-4 rounded" style={{ background: RIVALS }} aria-hidden />
              Rivals&apos; median
            </li>
          </ul>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {drawn.map((s) => (
              <Panel key={s.segment} series={s} currency={currency} />
            ))}
          </div>
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer font-mono text-[11px] text-accent">Show as a table</summary>
            <table className="mt-2 w-full tabular-nums">
              <thead className="text-left text-subtle">
                <tr className="border-b border-line">
                  <th className="py-1 font-normal">Segment</th>
                  <th className="py-1 font-normal">Scan</th>
                  <th className="py-1 text-right font-normal">{brandName}</th>
                  <th className="py-1 text-right font-normal">Rivals</th>
                </tr>
              </thead>
              <tbody>
                {drawn.flatMap((s) =>
                  s.points.map((p) => (
                    <tr key={`${s.segment}-${p.at}`} className="border-b border-line/60">
                      <td className="py-1">{s.segment}</td>
                      <td className="py-1">{time(p.at)}</td>
                      <td className="py-1 text-right">{num(p.mine)}</td>
                      <td className="py-1 text-right">{num(p.market)}</td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
          </details>
        </>
      )}
    </section>
  );
}
