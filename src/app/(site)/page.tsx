import Link from 'next/link';
import { redirect } from 'next/navigation';
import { DEFAULT_BRAND, isBrandId } from '@/lib/brands';
import { brandName } from '@/lib/pains';
import { fmt, totals, watched } from '../_components/data';
import { DemoVideo } from '../_components/demo-video';
import { ProductPreview } from '../_components/preview';
import { GITHUB, Heading, OLOSTEP } from '../_components/site';

type Props = { searchParams: Promise<{ brand?: string | string[] }> };

const longDate = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Karachi',
  }).format(new Date(iso));

const STEPS = [
  {
    n: '01',
    title: 'Read',
    body: "Olostep reads each rival's own product feed (prices, sale prices, stock) and searches public reviews for complaints.",
    detail: '1 credit per store · 250 newest products each',
  },
  {
    n: '02',
    title: 'Compute',
    body: 'Plain code works out medians by segment, sale depth, sell-outs and what changed overnight. The model never does arithmetic.',
    detail: 'Every figure becomes a numbered fact with links',
  },
  {
    n: '03',
    title: 'Advise',
    body: 'The model reads only those facts and picks the three that matter most, worded as actions a merchandiser can take today.',
    detail: 'Groq · structured output · 3 actions',
  },
  {
    n: '04',
    title: 'Check',
    body: "Any action that cites a missing fact, or quotes a number its facts don't contain, is thrown out before you see it.",
    detail: 'No receipt, no advice',
  },
];

const TOOLS = [
  'Looked at every store',
  'Compared prices',
  'Searched products',
  'Read customer complaints',
  'Checked what changed',
];

export default async function Launch({ searchParams }: Props) {
  // Old share links were /?brand=<id>; send them to the brief's own page.
  const asked = (await searchParams).brand;
  if (isBrandId(asked)) redirect(`/brief/${asked}`);

  const list = await watched();
  const lead = list.find((w) => w.brand.id === DEFAULT_BRAND) ?? list[0];
  const t = totals(list);
  const storeNames = [
    ...new Set(
      list.flatMap((w) =>
        w.brief.stores.map((s) =>
          s.name === w.brand.id ? w.brand.name : brandName(s.name),
        ),
      ),
    ),
  ];
  const first = lead?.brief.actions[0];
  const firstFact = first?.facts[0];

  return (
    <>
      {/* Hero: centered, then the product in a window */}
      <section className='relative overflow-hidden'>
        <div
          className='starfield pointer-events-none absolute inset-x-0 top-0 h-[520px]'
          aria-hidden
        />
        <div className='relative mx-auto max-w-5xl px-5 pt-20 text-center sm:pt-28'>
          <p className='animate-rise text-[13px] font-medium tracking-[0.08em] text-accent'>
            LIVE IN PAKISTAN, UNITED STATES AND UNITED KINGDOM
          </p>
          <h1 className='animate-rise delay-1 mx-auto mt-6 max-w-4xl text-[2.9rem] font-medium leading-[1.04] tracking-[-0.035em] text-balance sm:text-6xl lg:text-[4.6rem]'>
            The Ocularis: Your market, watched overnight
          </h1>
          <p className='animate-rise delay-2 mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted text-pretty sm:text-xl'>
            Ocularis reads your rivals&apos; stores and your customers&apos;
            complaints while you sleep, then hands your team three actions each
            morning, every figure linked to its source.
          </p>
          <div className='animate-rise delay-3 mt-9 flex flex-wrap items-center justify-center gap-3'>
            <Link
              href={`/brief/${lead?.brand.id ?? DEFAULT_BRAND}`}
              className='group rounded-lg bg-fg px-5 py-3 font-medium text-white transition hover:bg-black'
            >
              Read today&apos;s brief{' '}
              <span
                aria-hidden
                className='inline-block transition-transform group-hover:translate-x-0.5'
              >
                →
              </span>
            </Link>
            <Link
              href='/try'
              className='group rounded-lg bg-fg px-5 py-3 font-medium text-white transition hover:bg-black'
            >
              Try it on your store{' '}
              <span
                aria-hidden
                className='inline-block transition-transform group-hover:translate-x-0.5'
              >
                →
              </span>
            </Link>
            <span className='flex items-center gap-1.5'>
              <a
                href={GITHUB}
                target='_blank'
                rel='noreferrer'
                aria-label='Source code on GitHub'
                title='Source code on GitHub'
                className='grid h-12 w-12 place-items-center rounded-lg border border-line-2 bg-white text-muted transition hover:bg-panel-2 hover:text-fg'
              >
                <svg
                  width='20'
                  height='20'
                  viewBox='0 0 16 16'
                  fill='currentColor'
                  aria-hidden
                >
                  <path d='M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z' />
                </svg>
              </a>
            </span>
          </div>
        </div>

        {lead && (
          <div className='animate-rise delay-4 relative mx-auto mt-16 max-w-6xl px-5 sm:mt-20'>
            <div className='backdrop-Ocularis rounded-2xl p-3 sm:p-12'>
              <div className='relative'>
                <ProductPreview lead={lead} list={list} />
                {first && (
                  <div className='absolute -right-6 bottom-6 hidden w-80 rounded-xl border border-line bg-white p-4 text-left shadow-xl shadow-black/10 lg:block'>
                    <p className='ml-auto w-fit rounded-lg bg-panel-3 px-3 py-1.5 text-[12.5px] text-fg'>
                      Which rival discounts the most?
                    </p>
                    <p className='mt-3 font-mono text-[10.5px] text-subtle'>
                      ✓ Looked at every store · ✓ Compared prices
                    </p>
                    <p className='mt-2 text-[12.5px] leading-relaxed text-fg'>
                      Every answer is checked: a figure no tool returned never
                      reaches you.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Proof strip: the stores it reads, as a logo row */}
      <section
        aria-label='Stores watched'
        className='mx-auto max-w-6xl px-5 pt-16 text-center'
      >
        <p className='text-sm text-subtle'>
          Reading {fmt(t.products)} products across {t.stores} stores every
          morning, through{' '}
          <a
            href={OLOSTEP}
            className='text-fg underline decoration-line-2 underline-offset-4 hover:decoration-fg'
          >
            Olostep
          </a>
        </p>
        <ul className='mx-auto mt-6 flex max-w-5xl flex-wrap items-center justify-center gap-x-9 gap-y-3 text-lg font-semibold tracking-tight text-subtle/80'>
          {storeNames.slice(0, 14).map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </section>

      {/* Demo film */}
      <section
        id='demo'
        className='mx-auto max-w-6xl px-5 pt-32'
        aria-labelledby='demo-head'
      >
        <Heading
          id='demo-head'
          kicker='Two-minute demo'
          title={
            <>
              Watch it read a market. <em>Then ask it why.</em>
            </>
          }
        >
          The morning brief, its receipts, the agent answering a follow-up, and
          a live run on a store it had never seen.
        </Heading>
        <div className='backdrop-Ocularis mt-12 rounded-2xl p-2 sm:p-6'>
          <DemoVideo />
        </div>
      </section>

      {/* The brief as a front page */}
      {lead && (
        <section
          className='mx-auto max-w-6xl px-5 pt-32'
          aria-labelledby='brief-head'
        >
          <Heading
            id='brief-head'
            kicker='A brief, not a dashboard'
            title={
              <>
                Three things to do today. <em>Not forty charts.</em>
              </>
            }
          >
            Dashboards make you find the story. Ocularis writes it, ranks it and
            shows its receipts. This is the real brief it wrote for{' '}
            {lead.brand.name} this morning.
          </Heading>

          <article className='relative mt-12 overflow-hidden rounded-2xl border border-line bg-white shadow-sm'>
            <header className='border-b border-fg px-6 pb-5 pt-7 sm:px-10'>
              <div className='flex flex-wrap items-baseline justify-between gap-2 font-mono text-[11px] text-subtle'>
                <span>{longDate(lead.brief.snapshotAt)}</span>
                <span>
                  {lead.brand.market} edition · prices in {lead.brief.currency}
                </span>
              </div>
              <h3 className='mt-3 text-center font-serif text-4xl tracking-tight sm:text-6xl'>
                The {lead.brand.name} Morning Brief
              </h3>
              <p className='mt-2 text-center font-mono text-[11px] text-subtle'>
                {lead.brief.stores.length} stores read ·{' '}
                {fmt(lead.brief.stores.reduce((n, s) => n + s.products, 0))}{' '}
                products · {lead.brief.scanCredits} Olostep credits
              </p>
            </header>
            <ol className='grid divide-line md:grid-cols-3 md:divide-x'>
              {lead.brief.actions.map((a, i) => (
                <li key={a.title} className='flex flex-col px-6 py-8 sm:px-8'>
                  <span className='font-serif text-5xl leading-none text-brand'>
                    {i + 1}
                  </span>
                  <h4 className='mt-4 text-xl font-semibold leading-snug tracking-tight'>
                    {a.title}
                  </h4>
                  <p className='mt-3 text-[15px] leading-relaxed text-muted'>
                    {a.why}
                  </p>
                  <p className='mt-auto pt-6'>
                    <span className='block border-t border-line pt-4 font-mono text-[11px] text-subtle'>
                      Rests on {a.facts.length}{' '}
                      {a.facts.length === 1 ? 'fact' : 'facts'} ·{' '}
                      {a.facts.reduce((n, f) => n + f.links.length, 0)} sources
                    </span>
                  </p>
                </li>
              ))}
            </ol>
            <footer className='flex flex-wrap items-center justify-between gap-3 border-t border-line px-6 py-4 sm:px-10'>
              <p className='text-sm text-muted'>
                Every sentence above is backed by figures computed from the
                stores&apos; own feeds.
              </p>
              <Link
                href={`/brief/${lead.brand.id}`}
                className='rounded-lg bg-fg px-4 py-2.5 text-sm font-medium text-white hover:bg-black'
              >
                Open the full brief →
              </Link>
            </footer>
          </article>
        </section>
      )}

      {/* How it works */}
      <section
        id='how'
        className='mx-auto max-w-6xl px-5 pt-32'
        aria-labelledby='how-head'
      >
        <Heading
          id='how-head'
          kicker='How it works'
          title='Read. Compute. Advise. Check.'
        >
          A model is good at choosing and wording, and bad at arithmetic. So
          Ocularis splits the job: code does the numbers, the model does the
          judgement, and a final check makes sure the two agree.
        </Heading>
        <ol className='relative mt-16 grid gap-px overflow-hidden rounded-3xl border border-line bg-line md:grid-cols-4'>
          {STEPS.map((s) => (
            <li
              key={s.n}
              className='group relative bg-panel p-7 transition-colors hover:bg-panel-2'
            >
              <span className='font-mono text-xs text-accent'>{s.n}</span>
              <h3 className='mt-10 font-display text-3xl'>{s.title}</h3>
              <p className='mt-3 text-[15px] leading-relaxed text-muted'>
                {s.body}
              </p>
              <p className='mt-8 border-t border-line pt-4 font-mono text-[11px] text-subtle'>
                {s.detail}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Receipts */}
      <section
        className='mx-auto grid max-w-6xl gap-14 px-5 pt-32 lg:grid-cols-2 lg:items-center'
        aria-labelledby='receipts-head'
      >
        <Heading
          id='receipts-head'
          kicker='Every number has a receipt'
          title={
            <>
              Advice you can <em>check in one click.</em>
            </>
          }
        >
          Each action lists the facts it rests on, and each fact links to the
          real products and reviews behind it. If the model quotes a figure no
          fact contains, the action never reaches you.
        </Heading>
        {firstFact && (
          <figure className='rounded-3xl border border-line bg-panel p-6 sm:p-8'>
            <figcaption className='font-mono text-[11px] text-subtle'>
              From the {lead!.brand.name} brief
            </figcaption>
            <p className='mt-4 font-display text-2xl leading-snug'>
              {first!.title}
            </p>
            <div className='mt-6 rounded-2xl border border-line-2 bg-canvas/60 p-5'>
              <p className='font-mono text-[11px] text-accent'>Fact</p>
              <p className='mt-2 text-[15px] leading-relaxed text-fg'>
                {firstFact.text}
              </p>
              <ul className='mt-4 space-y-2 border-t border-line pt-4 text-sm'>
                {firstFact.links.slice(0, 3).map((l) => (
                  <li key={l.url}>
                    <a
                      href={l.url}
                      target='_blank'
                      rel='noreferrer'
                      className='group flex items-start gap-2 text-muted hover:text-fg'
                    >
                      <span className='mt-0.5 font-mono text-[11px] text-accent'>
                        ↗
                      </span>
                      <span className='underline decoration-line-2 underline-offset-4 group-hover:decoration-accent'>
                        {l.label}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className='mt-4 flex items-center gap-3 rounded-2xl border border-good/25 bg-good/5 px-5 py-3 text-sm'>
              <span className='font-mono text-good'>✓</span>
              <span className='text-muted'>
                Every number in this action appears in its facts.
              </span>
            </div>
          </figure>
        )}
      </section>

      {/* Ask */}
      <section
        className='mx-auto max-w-6xl px-5 pt-32'
        aria-labelledby='ask-head'
      >
        <div className='grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:items-center'>
          <div className='order-2 rounded-3xl border border-line bg-panel p-6 sm:p-8 lg:order-1'>
            <p className='font-mono text-[11px] text-subtle'>
              Ask Ocularis · TALA, United Kingdom
            </p>
            <p className='mt-4 ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-panel-3 px-4 py-3 text-[15px] text-fg'>
              Which rival has the most products sold out?
            </p>
            <ol className='mt-5 space-y-2 font-mono text-xs text-muted'>
              <li className='flex gap-3'>
                <span className='text-good'>✓</span> Looked at every store{' '}
                <span className='text-subtle'>· our brand and 6 rivals</span>
              </li>
            </ol>
            <p className='mt-4 max-w-[90%] rounded-2xl rounded-bl-md border border-line-2 bg-canvas/60 px-4 py-3 text-[15px] leading-relaxed'>
              The rival with the most sold-out products is Adanola, with 57
              items sold out.
            </p>
            <p className='mt-3 font-mono text-[11px] text-subtle'>
              Every figure came from a tool result · 0 Olostep credits
            </p>
          </div>
          <div className='order-1 lg:order-2'>
            <Heading
              id='ask-head'
              kicker='Ask Ocularis'
              title='Then ask it anything about your market.'
            >
              A tool-using agent answers follow-up questions over the saved
              scan. It chooses its own tools, shows each step as it goes, and is
              held to the same rule: a number in its answer must come from a
              tool.
            </Heading>
            <ul className='mt-8 flex flex-wrap gap-2'>
              {TOOLS.map((tool) => (
                <li
                  key={tool}
                  className='rounded-full border border-line-2 px-3 py-1.5 font-mono text-[11px] text-muted'
                >
                  {tool}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Anywhere */}
      <section
        className='mx-auto max-w-6xl px-5 pt-32'
        aria-labelledby='any-head'
      >
        <Heading
          id='any-head'
          kicker='Any brand, any country'
          title='Point it at a store. It finds the rivals.'
        >
          Give Ocularis a brand&apos;s website, a country and a currency.
          Olostep finds its real competitors, the model builds segments from the
          stores&apos; own product types, and the first brief arrives for about
          55 credits.
        </Heading>
        <ul className='mt-14 grid gap-5 md:grid-cols-3'>
          {list.map((w) => (
            <li key={w.brand.id}>
              <Link
                href={`/brief/${w.brand.id}`}
                className='group flex h-full flex-col rounded-3xl border border-line bg-panel p-7 transition hover:-translate-y-1 hover:border-line-2 hover:bg-panel-2'
              >
                <div className='flex items-center justify-between font-mono text-[11px] text-subtle'>
                  <span>{w.category}</span>
                  <span>
                    {w.brand.country} · {w.brand.currency}
                  </span>
                </div>
                <h3 className='mt-8 font-display text-4xl'>{w.brand.name}</h3>
                <p className='mt-1 text-sm text-muted'>{w.brand.market}</p>
                <dl className='mt-8 grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm'>
                  <div>
                    <dt className='text-subtle'>Rivals watched</dt>
                    <dd className='mt-1 font-display text-2xl tabular-nums'>
                      {w.brief.stores.length - 1}
                    </dd>
                  </div>
                  <div>
                    <dt className='text-subtle'>Products read</dt>
                    <dd className='mt-1 font-display text-2xl tabular-nums'>
                      {fmt(w.brief.stores.reduce((n, s) => n + s.products, 0))}
                    </dd>
                  </div>
                </dl>
                <p className='mt-6 text-[15px] leading-snug text-fg'>
                  <span className='font-mono text-[11px] text-accent'>
                    Today ·{' '}
                  </span>
                  {w.brief.actions[0]?.title}
                </p>
                <span className='mt-auto pt-6 text-sm text-accent'>
                  Open brief →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Cost */}
      <section
        className='mx-auto max-w-6xl px-5 pt-32'
        aria-labelledby='cost-head'
      >
        <div className='grid gap-10 rounded-[28px] border border-line bg-gradient-to-br from-panel-2 to-canvas p-8 sm:p-12 lg:grid-cols-[1.2fr_1fr]'>
          <Heading
            id='cost-head'
            kicker='Measured, not estimated'
            title='Cheap enough to run every single morning.'
          >
            The first design read product pages with AI extraction, 10 credits
            each. Reading each store&apos;s own product feed, or one category
            page for stores without a feed, does the same job for 1 credit per
            store. With weekly complaint checks that is about 550 credits a
            month per brand, inside Olostep&apos;s $8 starter plan.
          </Heading>
          <div className='flex flex-col justify-center gap-6'>
            <div>
              <div className='flex items-baseline justify-between text-sm text-subtle'>
                <span>AI extraction, 30 products a store</span>
                <span className='font-mono tabular-nums'>~3,000 credits</span>
              </div>
              <div className='mt-2 h-3 rounded-full bg-rival/80' />
            </div>
            <div>
              <div className='flex items-baseline justify-between text-sm text-subtle'>
                <span>One feed or category page per store</span>
                <span className='font-mono tabular-nums text-fg'>
                  10 credits
                </span>
              </div>
              <div className='mt-2 h-3 w-[0.5%] min-w-2 rounded-full bg-own' />
            </div>
            <p className='font-mono text-[11px] text-subtle'>
              One full scan of 10 stores and 2,499 products. Bars to scale;
              the short one is drawn at its smallest visible width.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section
        className='relative mx-auto max-w-6xl px-5 pt-32 text-center'
        aria-labelledby='cta-head'
      >
        <h2
          id='cta-head'
          className='mx-auto max-w-3xl font-display text-5xl leading-[1.02] tracking-tight text-balance sm:text-7xl'
        >
          See tomorrow&apos;s market <em>this morning.</em>
        </h2>
        <div className='mt-10 flex flex-wrap justify-center gap-3'>
          <Link
            href={`/brief/${lead?.brand.id ?? DEFAULT_BRAND}`}
            className='rounded-lg bg-fg px-6 py-3 font-medium text-white hover:bg-black'
          >
            Read today&apos;s brief
          </Link>
          <Link
            href='/docs'
            className='rounded-lg border border-line-2 px-6 py-3 font-medium text-fg hover:bg-panel-2'
          >
            Run it yourself
          </Link>
        </div>
      </section>
    </>
  );
}
