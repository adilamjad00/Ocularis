import { brandName } from "@/lib/pains";
import type { Brief } from "@/lib/brief";
import { PriceHistory } from "./price-history";

// Whole units for prices in the thousands (PKR), cents below that (USD, GBP).
const num = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: n >= 1000 ? 0 : 2 });

// The brief itself: actions, prices, history, complaints, stores. No data loading and no hooks, so a saved
// brief (the brief page) and one just made in the browser (Try it on your store) look the same.
export function BriefBody({ brief, ownId, ownName }: { brief: Brief; ownId: string; ownName: string }) {
  const currency = brief.currency;
  const current = { id: ownId, name: ownName };
  const nameOf = (id: string) => (id === ownId ? ownName : brandName(id));
  const maxGap = Math.max(1, ...brief.position.map((p) => Math.abs(p.gapPct)));
  return (
    <>
    {/* Actions */}
    <section aria-labelledby="actions">
      <h2 id="actions" className="text-lg font-semibold tracking-tight">
        Do these first
      </h2>
      <ol className="mt-6 space-y-4">
        {brief.actions.map((action, i) => (
          <li
            key={action.title}
            className="animate-rise group rounded-xl border border-line bg-panel p-5 transition-colors hover:border-line-2 sm:p-6"
            style={{ animationDelay: `${200 + i * 90}ms` }}
          >
            <div className="flex gap-5 sm:gap-7">
              <span className="w-6 text-xl font-semibold leading-none text-subtle tabular-nums">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-semibold leading-snug tracking-tight">{action.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{action.why}</p>
                <ul className="mt-6 space-y-3">
                  {action.facts.map((fact) => (
                    <li key={fact.id} className="rounded-lg border border-line bg-canvas/50 p-4">
                      <p className="text-[15px] leading-relaxed text-fg/90">{fact.text}</p>
                      <details className="group/src mt-2">
                        <summary className="cursor-pointer list-none font-mono text-[11px] text-accent [&::-webkit-details-marker]:hidden">
                          <span className="group-open/src:hidden">Show {fact.links.length} sources ↓</span>
                          <span className="hidden group-open/src:inline">Hide sources ↑</span>
                        </summary>
                        <ul className="mt-3 space-y-1.5 border-t border-line pt-3 text-sm">
                          {fact.links.map((l, i) => (
                            // Two sources can share a page and label (two quotes from one post), so the position keeps keys unique.
                            <li key={`${i}-${l.url}`} className="break-words">
                              <a href={l.url} target="_blank" rel="noreferrer" className="text-muted underline decoration-line-2 underline-offset-4 hover:text-fg hover:decoration-accent">
                                {l.label}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </details>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>

    {/* Prices */}
    <section aria-labelledby="prices">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="prices" className="text-lg font-semibold tracking-tight">
            Price position
          </h2>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Median in-stock price in {currency} from each store&apos;s newest 250 listings, by segment. Some rivals are
            premium labels.
          </p>
        </div>
      </div>
      <div className="mt-6 overflow-x-auto rounded-xl border border-line bg-panel">
        <table className="w-full text-sm tabular-nums">
          <thead className="text-left text-subtle">
            <tr className="border-b border-line">
              <th className="px-5 py-3 font-normal">Segment</th>
              <th className="px-5 py-3 text-right font-normal">{current.name}</th>
              <th className="px-5 py-3 text-right font-normal">Rivals</th>
              <th className="px-5 py-3 text-right font-normal">Gap</th>
              <th className="hidden w-[34%] px-5 py-3 font-normal sm:table-cell">
                <span className="sr-only">Gap, drawn</span>
                <span aria-hidden className="flex justify-between font-mono text-[11px]">
                  <span>cheaper</span>
                  <span>pricier</span>
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {brief.position.map((p) => {
              const w = (Math.abs(p.gapPct) / maxGap) * 50;
              return (
                <tr key={p.segment} className="border-b border-line/60 last:border-0">
                  <td className="px-5 py-3 text-fg">{p.segment}</td>
                  <td className="px-5 py-3 text-right">{num(p.mine)}</td>
                  <td className="px-5 py-3 text-right text-muted">{num(p.market)}</td>
                  <td className={`px-5 py-3 text-right font-mono text-xs ${p.gapPct > 0 ? "text-rival" : "text-accent"}`}>
                    {p.gapPct > 0 ? "+" : ""}
                    {p.gapPct}%
                  </td>
                  <td className="hidden px-5 py-3 sm:table-cell" aria-hidden>
                    <div className="relative flex h-6 items-center">
                      <span className="absolute left-1/2 h-full w-px bg-line-2" aria-hidden />
                      <span
                        aria-hidden
                        className={`absolute h-2 rounded-full ${p.gapPct > 0 ? "bg-rival" : "bg-own"}`}
                        style={p.gapPct > 0 ? { left: "50%", width: `${w}%` } : { right: "50%", width: `${w}%` }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>

    <PriceHistory history={brief.history ?? []} brandName={current.name} currency={currency} />

    {brief.pains?.length > 0 && (
      <section aria-labelledby="pains">
        <h2 id="pains" className="text-lg font-semibold tracking-tight">
          What customers complain about
        </h2>
        <p className="mt-2 max-w-xl text-sm text-muted">
          From public reviews and posts found by Olostep Search. Each complaint is counted once, with its source.
        </p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {brief.pains.map((t) => (
            <li key={`${t.brand}-${t.category}`} className="rounded-lg border border-line bg-panel p-5">
              <details className="group/p">
                <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-mono text-[11px] text-subtle">{nameOf(t.brand)}</span>
                    <span className="font-mono text-[11px] text-subtle">
                      {t.pages} {t.pages === 1 ? "page" : "pages"}
                    </span>
                  </span>
                  <span className="mt-2 flex items-baseline gap-3">
                    <span className="text-3xl font-semibold tabular-nums">{t.count}</span>
                    <span className="text-fg">{t.category}</span>
                  </span>
                  <span className="mt-2 block font-mono text-[11px] text-accent group-open/p:hidden">Read what they said ↓</span>
                </summary>
                <ul className="mt-4 space-y-3 text-sm text-muted">
                  {t.quotes.map((q) => (
                    <li key={q.id} className="border-l-2 border-brand pl-3 leading-relaxed">
                      “{q.text}”{" "}
                      <a href={q.url} target="_blank" rel="noreferrer" className="font-mono text-[11px] text-accent underline">
                        {new URL(q.url).hostname}
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ul>
      </section>
    )}

    {/* Stores */}
    <section aria-labelledby="stores">
      <h2 id="stores" className="text-lg font-semibold tracking-tight">
        Stores watched
      </h2>
      <div className="mt-6 overflow-x-auto rounded-xl border border-line bg-panel">
        <table className="w-full text-sm tabular-nums">
          <thead className="text-left text-subtle">
            <tr className="border-b border-line">
              <th className="px-5 py-3 font-normal">Store</th>
              <th className="px-5 py-3 text-right font-normal">Listings</th>
              <th className="px-5 py-3 text-right font-normal">On sale</th>
              <th className="px-5 py-3 text-right font-normal">Sold out</th>
            </tr>
          </thead>
          <tbody>
            {brief.stores.map((s) => (
              <tr key={s.name} className="border-b border-line/60 last:border-0">
                <td className="px-5 py-3">
                  <span className={s.name === current.id ? "text-accent" : "text-fg"}>{nameOf(s.name)}</span>
                  {s.name === current.id && <span className="ml-2 font-mono text-[11px] text-subtle">you</span>}
                </td>
                <td className="px-5 py-3 text-right">{s.products}</td>
                <td className="px-5 py-3 text-right text-muted">{s.onSale}</td>
                <td className="px-5 py-3 text-right text-muted">{s.soldOut ?? <span title="This store's pages show prices, not stock">not shown</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>

    <p className="border-t border-line pt-6 font-mono text-xs leading-relaxed text-subtle">
      Scan used {brief.scanCredits} Olostep credits
      {brief.painCredits ? `, complaint search ${brief.painCredits}` : ""}. Brief written in {brief.briefSeconds}s by{" "}
      {brief.model}. Each action cites figures computed from the stores&apos; own product feeds.
    </p>
    </>
  );
}
