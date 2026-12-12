import Link from 'next/link';
import type { Metadata } from 'next';
import { Mark } from '../../_components/mark';
import { GITHUB, Heading, OLOSTEP } from '../../_components/site';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Why Ocularis exists, what its name means and the rules it keeps.',
};

const PRINCIPLES = [
  {
    n: 'I',
    title: 'Numbers come from code',
    body: 'The model chooses and words. It never computes a figure you will read.',
  },
  {
    n: 'II',
    title: 'Show the receipt',
    body: 'Every fact links to the products or reviews behind it, one click away.',
  },
  {
    n: 'III',
    title: 'Cheap enough for every morning',
    body: "A scan costs about 10 credits. A tool you can't afford to run daily isn't watching.",
  },
  {
    n: 'IV',
    title: 'Any market, honestly',
    body: 'New countries and categories work out of the box, and the limits are written down.',
  },
];

const RINGS = [
  {
    color: 'bg-brand',
    name: 'Cobalt',
    meaning: 'The outer glass: the web, read every night.',
  },
  {
    color: 'bg-white ring-1 ring-line-2',
    name: 'White',
    meaning: 'The facts: plain figures, computed in code.',
  },
  {
    color: 'bg-accent',
    name: 'Light blue',
    meaning: 'The judgement: three actions worth taking.',
  },
  {
    color: 'bg-[#0b1020]',
    name: 'Black',
    meaning: 'The pupil: you, deciding what to do.',
  },
];

export default function About() {
  return (
    <>
      <section className='relative overflow-hidden'>
        <div
          className='starfield pointer-events-none absolute inset-0'
          aria-hidden
        />
        <div className='relative mx-auto max-w-6xl px-5 pb-10 pt-16 sm:pt-24'>
          <p className='animate-rise font-mono text-xs text-accent'>About</p>
          <h1 className='animate-rise delay-1 mt-5 max-w-4xl font-display text-5xl leading-[0.98] tracking-tight text-balance sm:text-7xl'>
            A second pair of eyes, <em>awake while you sleep.</em>
          </h1>
          <p className='animate-rise delay-2 mt-7 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl'>
            Small brands compete with rivals they can&apos;t afford to watch.
            Ocularis watches for them: it reads the market every night and says,
            plainly, what to do first.
          </p>
        </div>
      </section>

      <section
        id='name'
        className='mx-auto grid max-w-6xl gap-14 px-5 pt-20 lg:grid-cols-[1fr_1.1fr] lg:items-center'
        aria-labelledby='name-head'
      >
        <div className='relative mx-auto aspect-square w-full max-w-sm'>
          <Mark size={384} className='h-full w-full' />
        </div>
        <div>
          <Heading
            id='name-head'
            kicker='Why the name'
            title={
              <>
                Ocularis: <em>of the eye.</em>
              </>
            }
          >
            The project began as Ocularis, after the blue glass eye hung in
            homes and shops across Pakistan, Turkey and beyond to keep watch.
            Ocularis is the Latin for &ldquo;of the eyes&rdquo;: the same idea,
            for any market in any country.
          </Heading>
          <ul className='mt-10 space-y-4'>
            {RINGS.map((r) => (
              <li key={r.name} className='flex items-center gap-4'>
                <span
                  className={`h-6 w-6 shrink-0 rounded-full ${r.color}`}
                  aria-hidden
                />
                <span className='text-sm'>
                  <span className='text-fg'>{r.name}.</span>{' '}
                  <span className='text-muted'>{r.meaning}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        className='mx-auto max-w-6xl px-5 pt-32'
        aria-labelledby='rules-head'
      >
        <Heading
          id='rules-head'
          kicker='Principles'
          title='Four rules it keeps.'
        />
        <ol className='mt-12 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2'>
          {PRINCIPLES.map((p) => (
            <li key={p.n} className='bg-panel p-8'>
              <span className='font-display text-3xl text-accent'>{p.n}</span>
              <h3 className='mt-6 font-display text-3xl'>{p.title}</h3>
              <p className='mt-3 max-w-sm leading-relaxed text-muted'>
                {p.body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section
        className='mx-auto max-w-6xl px-5 pt-32'
        aria-labelledby='who-head'
      >
        <div className='grid gap-12 lg:grid-cols-2'>
          <Heading
            id='who-head'
            kicker="Who it's for"
            title='Teams who decide prices and ranges.'
          >
            Merchandisers, founders and e-commerce leads at brands with a
            handful of serious rivals and no analyst to watch them. The brief
            takes two minutes to read; the questions take seconds.
          </Heading>
          <div>
            <Heading
              kicker='How it was made'
              title='Built in a day, in the open.'
            >
              Ocularis was built for the Olostep &ldquo;Agents at Work&rdquo;
              hackathon in December 2026, on Olostep for web data, Groq for the
              model, and Next.js on Vercel.
            </Heading>
            <div className='mt-8 flex flex-wrap gap-3'>
              <Link
                href='/hackathon'
                className='rounded-lg bg-fg px-5 py-3 text-sm font-medium text-white hover:bg-black'
              >
                Read the case study
              </Link>
              <a
                href={GITHUB}
                className='rounded-full border border-line-2 px-5 py-3 text-sm text-fg hover:border-muted'
              >
                Source on GitHub
              </a>
              <a
                href={OLOSTEP}
                className='rounded-full border border-line-2 px-5 py-3 text-sm text-fg hover:border-muted'
              >
                Olostep
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
