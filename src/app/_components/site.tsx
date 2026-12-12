import Link from 'next/link';
import { DEFAULT_BRAND } from '@/lib/brands';
import { Wordmark } from './mark';

export const GITHUB = 'https://github.com/adilamjad00/Ocularis';
export const OLOSTEP = 'https://www.olostep.com';
const LIVE = `/brief/${DEFAULT_BRAND}`;

const NAV = [
  { href: '/#how', label: 'How it works' },
  { href: '/docs', label: 'Docs' },
  { href: '/hackathon', label: 'Case study' },
  { href: '/about', label: 'About' },
  { href: 'https://www.olostep.com', label: 'Olostep ↗' },
];

export function SiteHeader() {
  return (
    <header className='sticky top-0 z-40 border-b border-line/70 bg-canvas/75 backdrop-blur-md'>
      <div className='mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5'>
        <Link href='/' aria-label='Ocularis home' className='shrink-0'>
          <Wordmark />
        </Link>
        <nav
          aria-label='Main'
          className='hidden items-center gap-1 text-sm text-muted md:flex'
        >
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className='rounded-md px-3 py-2 transition-colors hover:text-fg'
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className='flex items-center gap-1 sm:gap-2'>
          {/* <a
            href={GITHUB}
            target='_blank'
            rel='noreferrer'
            aria-label='Ocularis on GitHub'
            className='hidden rounded-lg p-2 text-muted transition-colors hover:bg-panel-2 hover:text-fg lg:block'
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
          </a> */}
          {/* The two ways in: your own store, or today's brief. */}

          <Link href='/try' className='text-sm text-muted transition px-2'>
            Try your store{' '}
            <span
              aria-hidden
              className='inline-block transition-transform group-hover:translate-x-0.5'
            >
              ↗
            </span>
          </Link>

          <Link
            href={LIVE}
            // className='group hidden whitespace-nowrap rounded-lg bg-fg px-4 py-2 text-sm font-medium text-white transition hover:bg-black sm:block'
            className='group whitespace-nowrap rounded-lg bg-fg px-2 py-2 text-sm font-medium text-white transition hover:bg-black sm:px-3'
          >
            Open Brief{' '}
            <span
              aria-hidden
              className='inline-block transition-transform group-hover:translate-x-0.5'
            >
              →
            </span>
          </Link>
          <details className='relative md:hidden'>
            <summary className='cursor-pointer list-none rounded-lg border border-line-2 px-3 py-2 text-sm text-muted [&::-webkit-details-marker]:hidden'>
              Menu
            </summary>
            <nav
              aria-label='Main'
              className='absolute right-0 mt-2 w-48 rounded-xl border border-line bg-panel p-2 shadow-xl shadow-black/5'
            >
              <Link
                href={LIVE}
                className='block rounded-md px-3 py-2 text-sm font-medium text-fg hover:bg-panel-2 sm:hidden'
              >
                Open today&apos;s brief →
              </Link>
              {NAV.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className='block rounded-md px-3 py-2 text-sm text-muted hover:bg-panel-2 hover:text-fg'
                >
                  {n.label}
                </Link>
              ))}
              <a
                href={GITHUB}
                target='_blank'
                rel='noreferrer'
                className='block rounded-md px-3 py-2 text-sm text-muted hover:bg-panel-2 hover:text-fg'
              >
                GitHub ↗
              </a>
              <a
                href={OLOSTEP}
                target='_blank'
                rel='noreferrer'
                className='block rounded-md px-3 py-2 text-sm text-muted hover:bg-panel-2 hover:text-fg'
              >
                Olostep ↗
              </a>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { href: LIVE, label: "Today's brief" },
      { href: '/brief/colourpop', label: 'ColourPop, US' },
      { href: '/brief/wearetala', label: 'TALA, UK' },
      { href: '/#how', label: 'How it works' },
      { href: '/try', label: 'Try it on your store' },
    ],
  },
  {
    title: 'Build',
    links: [
      { href: '/docs', label: 'Docs' },
      { href: '/docs#api', label: 'HTTP API' },
      { href: '/hackathon', label: 'Case study' },
      { href: GITHUB, label: 'Source on GitHub' },
    ],
  },
  {
    title: 'Ocularis',
    links: [
      { href: '/about', label: 'About' },
      { href: '/about#name', label: 'Why the name' },
      { href: OLOSTEP, label: 'Powered by Olostep' },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className='relative mt-32 border-t border-line'>
      <div className='mx-auto grid max-w-6xl gap-12 px-5 py-16 md:grid-cols-[1.4fr_repeat(3,1fr)]'>
        <div>
          <Wordmark />
          <p className='mt-4 max-w-xs text-sm leading-relaxed text-muted'>
            Your market, watched overnight. Three actions every morning, each
            one with its receipts.
          </p>
        </div>
        {COLUMNS.map((c) => (
          <div key={c.title}>
            <h2 className='text-sm font-medium text-fg'>{c.title}</h2>
            <ul className='mt-4 space-y-2.5 text-sm text-muted'>
              {c.links.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className='transition-colors hover:text-fg'
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className='border-t border-line/60'>
        <p className='mx-auto max-w-6xl px-5 py-6 font-mono text-xs text-subtle'>
          Built for the Olostep “Agents at Work” hackathon, December 2026.
        </p>
      </div>
    </footer>
  );
}

// Section heading used across the marketing pages: a mono kicker, then a serif headline.
export function Heading({
  kicker,
  title,
  children,
  id,
  className = '',
}: {
  kicker: string;
  title: React.ReactNode;
  children?: React.ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <div className={`max-w-2xl ${className}`}>
      <p className='text-[13px] font-medium text-accent'>{kicker}</p>
      <h2
        id={id}
        className='mt-3 text-4xl font-medium leading-[1.08] tracking-[-0.03em] text-balance sm:text-5xl'
      >
        {title}
      </h2>
      {children && (
        <p className='mt-5 text-lg leading-relaxed text-muted text-pretty'>
          {children}
        </p>
      )}
    </div>
  );
}
