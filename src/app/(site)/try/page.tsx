import Link from "next/link";
import type { Metadata } from "next";
import { watched } from "../../_components/data";
import { TryForm } from "./try-form";

export const metadata: Metadata = {
  title: "Try it on your store",
  description: "Bring your own Olostep key: Ocularis finds your rivals, reads every store and writes your first brief live.",
};

export default async function TryPage() {
  const list = await watched();
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="starfield pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-5 pb-10 pt-16 sm:pt-20">
          <p className="animate-rise text-[13px] font-medium text-accent">Try it on your store</p>
          <h1 className="animate-rise delay-1 mt-4 max-w-3xl font-display text-5xl leading-[1.02] text-balance sm:text-6xl">
            Your store and your rivals, <em>in a few minutes.</em>
          </h1>
          <p className="animate-rise delay-2 mt-6 max-w-2xl text-lg leading-relaxed text-muted">
            Paste your store and your own Olostep key. Ocularis learns what you sell, finds who you compete with, reads
            every catalogue and writes your first brief while you watch.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-20">
        <TryForm />
      </section>

      <section className="border-t border-line bg-panel-2" aria-labelledby="no-key">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <p className="text-[13px] font-medium text-accent">No key?</p>
          <h2 id="no-key" className="mt-2 text-3xl font-medium tracking-[-0.03em] sm:text-4xl">
            Read today&apos;s briefs instead.
          </h2>
          <p className="mt-3 max-w-2xl text-muted">These brands are watched every morning. Each brief is free to read and to question with Ask Ocularis.</p>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {list.map(({ brand, brief, category }) => (
              <li key={brand.id}>
                <Link
                  href={`/brief/${brand.id}`}
                  className="flex h-full flex-col rounded-xl border border-line bg-white p-6 transition hover:border-line-2 hover:shadow-sm"
                >
                  <span className="flex items-center justify-between font-mono text-[11px] text-subtle">
                    <span>
                      {category} · {brand.market}
                    </span>
                    <span>{brief.stores.length} stores</span>
                  </span>
                  <span className="mt-3 text-lg font-semibold">{brand.name}</span>
                  <span className="mt-3 text-sm leading-relaxed text-muted">
                    <span className="font-medium text-fg">1.</span> {brief.actions[0]?.title}
                  </span>
                  <span className="mt-auto pt-5 text-sm font-medium text-accent">Open the brief →</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
