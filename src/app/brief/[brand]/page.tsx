import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isBrandId, listBrands } from "@/lib/brands";
import { brandName } from "@/lib/pains";
import { loadBrief } from "@/lib/run";
import { Mark, Wordmark } from "../../_components/mark";
import { AskOcularis } from "../ask";
import { PriceHistory } from "../price-history";
import { RunNow } from "../run-now";
import { ShareLink } from "../share-link";

const when = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" }).format(new Date(iso)) + " PKT";
const longDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Karachi" }).format(new Date(iso));

// Whole units for prices in the thousands (PKR), cents below that (USD, GBP).
const num = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: n >= 1000 ? 0 : 2 });

type Loaded = NonNullable<Awaited<ReturnType<typeof loadBrief>>>;

// Starter questions built from the brief, so they always have an answer in the data.
function examplesFor(brief: Loaded) {
  const above = brief.position.find((p) => p.gapPct > 0);
  const below = brief.position.find((p) => p.gapPct < 0);
  return [
    above ? `Why are we pricier on ${above.segment}?` : "Where are we priced above our rivals?",
    below ? `Who discounts ${below.segment} the most?` : "Which rival discounts the most?",
    "What do customers complain about most?",
  ];
}

type Props = { params: Promise<{ brand: string }> };

// Only a brand with a saved folder is read; any other id is a 404.
async function load(params: Props["params"]) {
  const { brand: id } = await params;
  if (!isBrandId(id)) notFound();
  const brands = await listBrands();
  const current = brands.find((b) => b.id === id);
  if (!current) notFound();
  return { brands, current, brief: await loadBrief(current.id) };
}

// A shared link previews as the brand's brief, led by its first action.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { current, brief } = await load(params);
  const title = `${current.name} morning brief`;
  const description = `${current.market}, ${current.currency}. First action: ${brief?.actions[0]?.title ?? "none yet"}. Every figure links to its source.`;
  return { title, description, openGraph: { title: `${title} · Ocularis`, description, type: "article" }, twitter: { card: "summary", title, description } };
}

export default async function BriefPage({ params }: Props) {
  const { brands, current, brief } = await load(params);
  const currency = brief?.currency ?? current.currency;
  const nameOf = (id: string) => (id === current.id ? current.name : brandName(id));
  const path = `/brief/${current.id}`;
  const maxGap = Math.max(1, ...(brief?.position ?? []).map((p) => Math.abs(p.gapPct)));

  return (
    <div className="flex min-h-dvh">
      {/* Sidebar, as in a workspace app: home, brands, then the sections of this brief */}
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line bg-panel-2 lg:flex" aria-label="Workspace">
        <div className="flex h-14 items-center border-b border-line px-4">
          <Link href="/" aria-label="Ocularis home">
            <Wordmark />
          </Link>
        </div>
        <nav aria-label="Brands" className="px-3 pt-4">
          <p className="px-2.5 text-xs font-medium text-subtle">Brands</p>
          <ul className="mt-1.5 space-y-0.5 text-sm">
            {brands.map((b) => (
              <li key={b.id}>
                <Link
                  href={`/brief/${b.id}`}
                  aria-current={b.id === current.id ? "page" : undefined}
                  className={`flex items-center justify-between rounded-md px-2.5 py-1.5 ${
                    b.id === current.id ? "bg-panel-3 font-medium text-fg" : "text-muted hover:bg-panel-3/60 hover:text-fg"
                  }`}
                >
                  {b.name}
                  <span className="font-mono text-[11px] text-subtle">{b.country}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {brief && (
          <nav aria-label="This brief" className="px-3 pt-6">
            <p className="px-2.5 text-xs font-medium text-subtle">This brief</p>
            <ul className="mt-1.5 space-y-0.5 text-sm text-muted">
              {[
                ["actions", "Actions"],
                ["prices", "Price position"],
                ["history", "Price history"],
                ...(brief.pains?.length ? [["pains", "Complaints"]] : []),
                ["stores", "Stores"],
              ].map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`} className="block rounded-md px-2.5 py-1.5 hover:bg-panel-3/60 hover:text-fg">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <div className="mt-auto space-y-0.5 border-t border-line p-3 text-sm text-muted">
          <Link href="/docs" className="block rounded-md px-2.5 py-1.5 hover:bg-panel-3/60 hover:text-fg">
            Docs
          </Link>
          <Link href="/hackathon" className="block rounded-md px-2.5 py-1.5 hover:bg-panel-3/60 hover:text-fg">
            Case study
          </Link>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md">
          <div className="flex h-14 items-center gap-3 px-4 sm:px-8">
            <Link href="/" aria-label="Ocularis home" className="shrink-0 lg:hidden">
              <Mark />
            </Link>
            <p className="min-w-0 truncate text-sm text-muted">
              <span className="hidden sm:inline">Brands / </span>
              <span className="text-fg">{current.name}</span> / Morning brief
            </p>
            <div className="ml-auto flex items-center gap-2">
              {brief && <ShareLink path={path} />}
              {brief && (
                <a href={`/api/prices?brand=${current.id}`} className="hidden rounded-md border border-line-2 px-3 py-1.5 text-sm text-fg hover:bg-panel-2 sm:block">
                  Export CSV
                </a>
              )}
            </div>
          </div>
          <nav aria-label="Brands" className="flex gap-1 overflow-x-auto border-t border-line px-4 py-2 text-sm [scrollbar-width:none] lg:hidden">
            {brands.map((b) => (
              <Link
                key={b.id}
                href={`/brief/${b.id}`}
                aria-current={b.id === current.id ? "page" : undefined}
                className={`shrink-0 rounded-md px-2.5 py-1 ${b.id === current.id ? "bg-panel-3 text-fg" : "text-muted"}`}
              >
                {b.name}
              </Link>
            ))}
          </nav>
        </header>

        <div className="px-4 pb-24 sm:px-8">
          <section className="border-b border-line py-8">
            <p className="text-[13px] font-medium text-accent">
              {brief ? `${longDate(brief.snapshotAt)} · ${current.market} · ${currency}` : current.market}
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">{current.name} morning brief</h1>
            {brief && (
              <p className="mt-3 text-sm text-muted">
                Read {when(brief.snapshotAt)} from {brief.stores.length} stores ·{" "}
                {brief.previousAt ? `compared with ${when(brief.previousAt)}` : "first scan, nothing to compare yet"}
              </p>
            )}
          </section>

        {!brief ? (
          <p className="mt-10 text-muted">
            No brief yet. Run <code className="font-mono text-fg">npm run scan -- {current.id}</code>, then{" "}
            <code className="font-mono text-fg">npm run brief -- {current.id}</code>.
          </p>
        ) : (
          <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_380px]">
            <div className="min-w-0 space-y-12">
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
                                    {fact.links.map((l) => (
                                      <li key={l.label} className="break-words">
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
                          <td className="px-5 py-3 text-right text-muted">{s.soldOut}</td>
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
            </div>

            <aside className="space-y-5 xl:sticky xl:top-20 xl:self-start">
              <AskOcularis brand={current.id} brandName={current.name} examples={examplesFor(brief)} />
              <RunNow brand={current.id} />
            </aside>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
