import Link from "next/link";
import { Mark } from "./_components/mark";

export default function NotFound() {
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden px-5 text-center">
      <div className="starfield pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative">
        <Mark size={88} className="mx-auto opacity-90" />
        <p className="mt-8 font-mono text-xs text-accent">404</p>
        <h1 className="mt-3 font-display text-5xl tracking-tight sm:text-6xl">
          Nothing to watch <em>here.</em>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-muted">That page or brand isn&apos;t one Ocularis knows.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="rounded-lg bg-fg px-5 py-3 text-sm font-medium text-white hover:bg-black">
            Home
          </Link>
          <Link href="/brief/limelight" className="rounded-full border border-line-2 px-5 py-3 text-sm text-fg hover:border-muted">
            Today&apos;s brief
          </Link>
        </div>
      </div>
    </main>
  );
}
