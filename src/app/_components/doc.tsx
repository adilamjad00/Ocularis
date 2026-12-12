// Shared layout for long pages (docs, case study): a sticky contents rail beside the text.
export function DocShell({
  kicker,
  title,
  lede,
  toc,
  children,
}: {
  kicker: string;
  title: React.ReactNode;
  lede: React.ReactNode;
  toc: { id: string; label: string }[];
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <div className="starfield pointer-events-none absolute inset-x-0 top-0 h-[420px]" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-5 pt-16 sm:pt-24">
        <p className="animate-rise font-mono text-xs text-accent">{kicker}</p>
        <h1 className="animate-rise delay-1 mt-5 max-w-4xl font-display text-5xl leading-[0.98] tracking-tight text-balance sm:text-7xl">
          {title}
        </h1>
        <p className="animate-rise delay-2 mt-7 max-w-2xl text-lg leading-relaxed text-muted text-pretty sm:text-xl">{lede}</p>
      </div>
      <div className="relative mx-auto mt-16 grid max-w-6xl gap-12 px-5 lg:grid-cols-[200px_minmax(0,1fr)]">
        <nav aria-label="On this page" className="hidden lg:block">
          <div className="sticky top-24">
            <p className="font-mono text-[11px] text-subtle">On this page</p>
            <ol className="mt-3 space-y-2 border-l border-line text-sm">
              {toc.map((t) => (
                <li key={t.id}>
                  <a href={`#${t.id}`} className="-ml-px block border-l border-transparent pl-4 text-muted transition-colors hover:border-accent hover:text-fg">
                    {t.label}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>
        <div className="prose-canvas min-w-0 max-w-3xl">{children}</div>
      </div>
    </div>
  );
}

export function DocSection({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="border-t border-line pb-6 pt-12 first:border-0 first:pt-0" aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`} className="font-display text-3xl tracking-tight text-fg sm:text-4xl">
        {title}
      </h2>
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

export function Code({ children, label }: { children: string; label?: string }) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-panel">
      {label && <figcaption className="border-b border-line px-4 py-2 font-mono text-[11px] text-subtle">{label}</figcaption>}
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-fg">
        <code>{children}</code>
      </pre>
    </figure>
  );
}

export function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-panel">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-line">
            {head.map((h) => (
              <th key={h} className="px-4 py-3 font-normal text-subtle">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-line/60 align-top last:border-0">
              {r.map((c, j) => (
                <td key={j} className={`px-4 py-3 ${j === 0 ? "text-fg" : "text-muted"}`}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Note({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-brand/40 bg-brand/10 px-5 py-4 text-[15px] leading-relaxed text-fg">{children}</div>;
}
