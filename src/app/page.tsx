import { DEFAULT_BRAND, isBrandId, listBrands } from "../lib/brands";
import { brandName } from "../lib/pains";
import { loadBrief } from "../lib/run";
import { AskNazar } from "./ask-nazar";
import { PriceHistory } from "./price-history";
import { RunNow } from "./run-now";
import { ShareLink } from "./share-link";
import type { Metadata } from "next";

const when = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" }).format(
    new Date(iso),
  ) + " PKT";

// Whole units for prices in the thousands (PKR), cents below that (USD).
const num = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: n >= 1000 ? 0 : 2 });

// Starter questions built from the brief, so they always have an answer in the data.
function examplesFor(brief: NonNullable<Awaited<ReturnType<typeof loadBrief>>>) {
  const above = brief.position.find((p) => p.gapPct > 0);
  const below = brief.position.find((p) => p.gapPct < 0);
  return [
    above ? `Why are we pricier on ${above.segment}?` : "Where are we priced above our rivals?",
    below ? `Who discounts ${below.segment} the most?` : "Which rival discounts the most?",
    "What do customers complain about most?",
  ];
}

type Props = { searchParams: Promise<{ brand?: string | string[] }> };

// Only a brand with a saved folder is read; anything else shows the default.
async function pick(searchParams: Props["searchParams"]) {
  const brands = await listBrands();
  const asked = (await searchParams).brand;
  const current = brands.find((b) => b.id === asked && isBrandId(asked)) ?? brands.find((b) => b.id === DEFAULT_BRAND) ?? brands[0];
  return { brands, current };
}

const pathOf = (id: string) => (id === DEFAULT_BRAND ? "/" : `/?brand=${id}`);

// A shared link previews as the brand's brief, led by its first action.
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { current } = await pick(searchParams);
  const brief = current ? await loadBrief(current.id) : null;
  if (!current || !brief) return {};
  const title = `${current.name} morning brief · Nazar`;
  const description = `${current.market}, ${current.currency}. First action: ${brief.actions[0]?.title ?? "none yet"}. Every figure links to its source.`;
  return { title, description, openGraph: { title, description, type: "article" }, twitter: { card: "summary", title, description } };
}

export default async function Home({ searchParams }: Props) {
  const { brands, current } = await pick(searchParams);
  const brief = current ? await loadBrief(current.id) : null;
  const currency = brief?.currency ?? current?.currency ?? "PKR";
  const nameOf = (id: string) => (id === current?.id ? current.name : brandName(id));

  return (
    <main className="mx-auto max-w-3xl px-5 py-10 sm:py-16">
      <header>
        <p className="text-sm font-medium text-amber-400">Nazar</p>
        <h1 className="mt-1 text-3xl font-semibold text-balance">
          {brief ? `Morning brief for ${current!.name}` : "Your market, watched overnight."}
        </h1>
        {brands.length > 1 && (
          <nav aria-label="Brands" className="mt-4 flex flex-wrap gap-2 text-sm">
            {brands.map((b) => (
              <a
                key={b.id}
                href={pathOf(b.id)}
                aria-current={b.id === current?.id ? "page" : undefined}
                className={
                  b.id === current?.id
                    ? "rounded-full bg-amber-400 px-3 py-1 font-medium text-stone-950"
                    : "rounded-full border border-stone-700 px-3 py-1 text-stone-300 hover:border-stone-500"
                }
              >
                {b.name} <span className="opacity-70">· {b.market}</span>
              </a>
            ))}
          </nav>
        )}
        {brief && (
          <p className="mt-2 text-sm text-stone-400">
            {current!.market} · prices in {currency}. Store data read {when(brief.snapshotAt)} from {brief.stores.length} online
            stores.{" "}
            {brief.previousAt ? `Compared with ${when(brief.previousAt)}.` : "First scan, so no changes to compare yet."}{" "}
            <ShareLink path={pathOf(current!.id)} />
          </p>
        )}
      </header>

      {!brief ? (
        <p className="mt-8 text-stone-300">
          No brief yet. Run <code className="text-amber-300">npm run scan</code>, then{" "}
          <code className="text-amber-300">npm run brief</code>.
        </p>
      ) : (
        <>
          <AskNazar brand={current!.id} examples={examplesFor(brief)} />

          <RunNow brand={current!.id} />

          <section className="mt-10" aria-labelledby="actions">
            <h2 id="actions" className="text-lg font-semibold">
              Do these first
            </h2>
            <ol className="mt-4 space-y-4">
              {brief.actions.map((action, i) => (
                <li key={action.title} className="rounded-lg border border-stone-800 bg-stone-900 p-5">
                  <div className="flex gap-4">
                    <span className="text-2xl font-semibold text-amber-400 tabular-nums">{i + 1}</span>
                    <div className="min-w-0">
                      <h3 className="text-lg font-medium">{action.title}</h3>
                      <p className="mt-1 text-stone-300">{action.why}</p>
                      <ul className="mt-4 space-y-3 border-t border-stone-800 pt-3 text-sm">
                        {action.facts.map((fact) => (
                          <li key={fact.id}>
                            <p className="text-stone-400">{fact.text}</p>
                            <details className="mt-1">
                              <summary className="cursor-pointer text-amber-300">Sources ({fact.links.length})</summary>
                              <ul className="mt-1 space-y-1">
                                {fact.links.map((l) => (
                                  <li key={l.label} className="break-words">
                                    <a href={l.url} target="_blank" rel="noreferrer" className="underline">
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

          <section className="mt-12" aria-labelledby="prices">
            <h2 id="prices" className="text-lg font-semibold">
              Price position
            </h2>
            <p className="mt-1 text-sm text-stone-400">
              Median in-stock price in {currency}, from each store's newest 250 listings, grouped into comparable
              segments. Some rivals are premium labels.{" "}
              <a href={`/api/prices?brand=${current!.id}`} className="text-amber-300 underline">
                Download CSV
              </a>
            </p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm tabular-nums">
                <thead className="text-left text-stone-400">
                  <tr className="border-b border-stone-800">
                    <th className="py-2 font-medium">Segment</th>
                    <th className="py-2 text-right font-medium">{current!.name}</th>
                    <th className="py-2 text-right font-medium">Rivals</th>
                    <th className="py-2 text-right font-medium">Gap</th>
                  </tr>
                </thead>
                <tbody>
                  {brief.position.map((p) => (
                    <tr key={p.segment} className="border-b border-stone-900">
                      <td className="py-2">{p.segment}</td>
                      <td className="py-2 text-right">{num(p.mine)}</td>
                      <td className="py-2 text-right">{num(p.market)}</td>
                      <td className="py-2 text-right">
                        {p.gapPct > 0 ? "+" : ""}
                        {p.gapPct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <PriceHistory history={brief.history ?? []} brandName={current!.name} currency={currency} />

          {brief.pains?.length > 0 && (
            <section className="mt-12" aria-labelledby="pains">
              <h2 id="pains" className="text-lg font-semibold">
                What customers complain about
              </h2>
              <p className="mt-1 text-sm text-stone-400">
                From public reviews and posts found by Olostep Search. Each complaint is counted once, with its source.
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                {brief.pains.map((t) => (
                  <li key={`${t.brand}-${t.category}`} className="rounded-lg border border-stone-800 p-3">
                    <details>
                      <summary className="cursor-pointer">
                        <span className="font-medium">{nameOf(t.brand)}</span>: {t.category}
                        <span className="text-stone-400">
                          {" "}
                          · {t.count} complaints on {t.pages} {t.pages === 1 ? "page" : "pages"}
                        </span>
                      </summary>
                      <ul className="mt-2 space-y-2 text-stone-300">
                        {t.quotes.map((q) => (
                          <li key={q.id} className="border-l-2 border-stone-700 pl-3">
                            “{q.text}”{" "}
                            <a href={q.url} target="_blank" rel="noreferrer" className="text-amber-300 underline">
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

          <section className="mt-12" aria-labelledby="stores">
            <h2 id="stores" className="text-lg font-semibold">
              Stores watched
            </h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm tabular-nums">
                <thead className="text-left text-stone-400">
                  <tr className="border-b border-stone-800">
                    <th className="py-2 font-medium">Store</th>
                    <th className="py-2 text-right font-medium">Listings</th>
                    <th className="py-2 text-right font-medium">On sale</th>
                    <th className="py-2 text-right font-medium">Sold out</th>
                  </tr>
                </thead>
                <tbody>
                  {brief.stores.map((s) => (
                    <tr key={s.name} className="border-b border-stone-900">
                      <td className="py-2">{nameOf(s.name)}</td>
                      <td className="py-2 text-right">{s.products}</td>
                      <td className="py-2 text-right">{s.onSale}</td>
                      <td className="py-2 text-right">{s.soldOut}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-12" aria-labelledby="next">
            <h2 id="next" className="text-lg font-semibold">
              Coming next
            </h2>
            <ul className="mt-3 grid gap-3 text-sm text-stone-400 sm:grid-cols-2">
              <li className="rounded-lg border border-dashed border-stone-800 p-4">
                <span className="block font-medium text-stone-200">Leads</span>
                Wholesale buyers and stockists worth contacting.
              </li>
              <li className="rounded-lg border border-dashed border-stone-800 p-4">
                <span className="block font-medium text-stone-200">Brand mentions</span>
                Where people talk about you beyond complaints: press, creators, social posts.
              </li>
            </ul>
          </section>

          <footer className="mt-12 border-t border-stone-800 pt-4 text-sm text-stone-500">
            Scan used {brief.scanCredits} Olostep credits
            {brief.painCredits ? `, complaint search ${brief.painCredits}` : ""}. Brief written in {brief.briefSeconds}s by {brief.model}. Each
            action cites figures computed from the stores' own product feeds.
          </footer>
        </>
      )}
    </main>
  );
}
