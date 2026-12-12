import { Geist, Geist_Mono } from 'next/font/google';
import type { Metadata } from 'next';
import './globals.css';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' });
const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
});

const description =
  'An AI agent that watches your rivals and customers overnight from live web data, then hands you three ranked actions each morning, every figure linked to its source.';

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.SITE_URL ?? 'https://ocularis123.vercel.app',
  ),
  title: {
    default: 'Ocularis · Your market, watched overnight',
    template: '%s · Ocularis',
  },
  description,
  openGraph: {
    title: 'Ocularis',
    description,
    type: 'website',
    siteName: 'Ocularis',
  },
  twitter: { card: 'summary_large_image', title: 'Ocularis', description },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang='en'
      data-scroll-behavior='smooth'
      className={`${geist.variable} ${geistMono.variable}`}
    >
      <body className='min-h-dvh bg-canvas font-sans text-fg antialiased'>
        {children}
      </body>
    </html>
  );
}
