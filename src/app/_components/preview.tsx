import type { Watched } from "./data";
import { Mark } from "./mark";

const day = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", timeZone: "Asia/Karachi" }).format(new Date(iso));

const NAV = ["Home", "Morning brief", "Prices", "Price history", "Complaints", "Stores"];

// The hero's product shot, drawn from a real saved brief rather than a screenshot, so it never goes stale.
export function ProductPreview({ lead, list }: { lead: Watched; list: Watched[] }) {
  const { brand, brief } = lead;
  const code = brand.name.slice(0, 2).toUpperCase();
  const facts = brief.actions.flatMap((a) => a.facts).filter((f, i, all) => all.findIndex((g) => g.id === f.id) === i);

  return (
    <div className="pointer-events-none select-none overflow-hidden rounded-xl border border-black/10 bg-white text-left shadow-[0_30px_80px_-20px_rgba(17,17,20,0.35)]" aria-hidden>
      {/* Top bar */}
      <div className="flex h-11 items-center gap-3 border-b border-line bg-panel-2 px-3">
        <span className="flex items-center gap-2 text-[13px] font-medium text-fg">
          <Mark size={18} />
          {brand.name} <span className="text-subtle">▾</span>
        </span>
        <span className="mx-auto hidden w-72 items-center justify-between rounded-md border border-line bg-white px-2.5 py-1 text-[12px] text-subtle sm:flex">
          Search {brand.name}… <span className="font-mono text-[10px]">⌘K</span>
        </span>
        <span className="ml-auto rounded-md border border-line bg-white px-2.5 py-1 text-[12px] text-fg sm:ml-0">Ask Ocularis</span>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <div className="hidden w-52 shrink-0 border-r border-line bg-panel-2 p-3 md:block">
          <p className="rounded-md border border-line bg-white px-2.5 py-1.5 text-[12px] text-fg">＋ Watch a brand</p>
          <ul className="mt-4 space-y-0.5 text-[12.5px] text-muted">
            {NAV.map((n, i) => (
              <li key={n} className={`rounded-md px-2.5 py-1.5 ${i === 1 ? "bg-panel-3 text-fg" : ""}`}>
                {n}
              </li>
            ))}
          </ul>
          <p className="mt-5 px-2.5 text-[11px] text-subtle">Brands</p>
          <ul className="mt-1 space-y-0.5 text-[12.5px] text-muted">
            {list.map((w) => (
              <li key={w.brand.id} className="flex items-center justify-between rounded-md px-2.5 py-1.5">
                {w.brand.name}
                <span className="font-mono text-[10px] text-subtle">{w.brand.country}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Main */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-5 border-b border-line px-4 text-[12.5px] text-muted">
            <span className="py-2.5 font-medium text-fg">Morning brief</span>
            {["Actions", "Prices", "Complaints", "Stores"].map((t, i) => (
              <span key={t} className={`py-2.5 ${i === 0 ? "border-b-2 border-fg text-fg" : ""}`}>
                {t}
              </span>
            ))}
            <span className="ml-auto hidden rounded-md bg-brand px-2.5 py-1 text-[11.5px] font-medium text-white sm:inline">Run now</span>
          </div>
          <div className="flex items-center justify-between border-b border-line px-4 py-2 text-[12px]">
            <span className="text-fg">
              Do these first <span className="ml-1 text-accent">{brief.actions.length}</span>
            </span>
            <span className="font-mono text-[10.5px] text-subtle">
              {brief.stores.length} stores · {brief.scanCredits} credits
            </span>
          </div>
          <ul className="text-[12.5px]">
            {brief.actions.map((a, i) => (
              <li key={a.title} className="flex items-center gap-3 border-b border-line/70 px-4 py-2.5">
                <span className="w-10 shrink-0 font-mono text-[11px] text-subtle">
                  {code}-{i + 1}
                </span>
                <span className="min-w-0 flex-1 truncate font-medium text-fg">{a.title}</span>
                <span className="hidden shrink-0 rounded border border-line px-1.5 py-0.5 text-[10.5px] text-muted sm:inline">
                  <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-own align-middle" />
                  {a.facts.length} {a.facts.length === 1 ? "fact" : "facts"}
                </span>
                <span className="hidden shrink-0 rounded border border-line px-1.5 py-0.5 text-[10.5px] text-muted lg:inline">
                  {a.facts.reduce((n, f) => n + f.links.length, 0)} sources
                </span>
                <span className="shrink-0 rounded border border-line px-1.5 py-0.5 text-[10.5px] text-muted">{day(brief.snapshotAt)}</span>
              </li>
            ))}
          </ul>
          <div className="border-b border-line bg-panel-2/60 px-4 py-2 text-[12px] text-fg">
            Facts behind them <span className="ml-1 text-accent">{facts.length}</span>
          </div>
          <ul className="text-[12px]">
            {facts.slice(0, 4).map((f, i) => (
              <li key={f.id} className="flex items-center gap-3 border-b border-line/70 px-4 py-2.5">
                <span className="w-10 shrink-0 font-mono text-[11px] text-subtle">F{i + 1}</span>
                <span className="min-w-0 flex-1 truncate text-muted">{f.text}</span>
                <span className="shrink-0 rounded border border-line px-1.5 py-0.5 text-[10.5px] text-muted">{f.links.length} links</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
