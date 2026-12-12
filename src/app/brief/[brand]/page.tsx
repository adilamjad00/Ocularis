import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isBrandId, listBrands } from "@/lib/brands";
import { loadBrief } from "@/lib/run";
import { Mark, Wordmark } from "../../_components/mark";
import { AskOcularis } from "../ask";
import { BriefBody } from "../brief-body";
import { RunNow } from "../run-now";
import { ShareLink } from "../share-link";

const when = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" }).format(new Date(iso)) + " PKT";
const longDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Karachi" }).format(new Date(iso));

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
  const path = `/brief/${current.id}`;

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
              <BriefBody brief={brief} ownId={current.id} ownName={current.name} />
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
