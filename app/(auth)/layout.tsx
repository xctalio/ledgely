import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import { ThemeToggle } from '@/app/(dashboard)/theme-toggle';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-[#f4f4f6] text-zinc-950 transition-colors duration-300 dark:bg-[#050506] dark:text-white">
      {/* Monochrome ambient lighting & subtle grid */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="monochrome-grid absolute inset-0 opacity-80 [mask-image:linear-gradient(to_bottom,black,transparent_78%)]" />
        <div className="animate-float-slow absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-zinc-950/[0.06] blur-[110px] dark:bg-white/[0.07]" />
        <div className="animate-float-reverse absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-zinc-900/[0.05] blur-[110px] dark:bg-white/[0.04]" />
      </div>

      {/* Subtle corner theme toggle */}
      <div className="fixed right-5 top-5 z-20">
        <ThemeToggle compact />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl items-center gap-16 px-5 py-10 sm:px-8 lg:px-12">
        <aside className="hidden flex-1 lg:block">
          <Link href="/" className="mb-14 flex w-fit items-center gap-3 transition-opacity hover:opacity-80">
            <span className="glass-surface-subtle inline-flex rounded-2xl p-1">
              <BrandLogo size="lg" />
            </span>
            <span className="text-2xl font-semibold tracking-tight">Ledgely</span>
          </Link>

          <p
            style={{ '--delay': '40ms' } as React.CSSProperties}
            className="animate-enter-up mb-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-500 dark:text-zinc-400"
          >
            Trading journal
          </p>
          <h1
            style={{ '--delay': '110ms' } as React.CSSProperties}
            className="animate-enter-up max-w-lg text-5xl font-semibold leading-[1.05] tracking-[-0.04em] text-zinc-950 dark:text-white"
          >
            Trade with more clarity.
          </h1>
          <p
            style={{ '--delay': '180ms' } as React.CSSProperties}
            className="animate-enter-up mt-6 max-w-md text-sm leading-6 text-zinc-600 dark:text-zinc-400"
          >
            A calm workspace to log decisions, understand performance,
            and build a more consistent trading process.
          </p>

          <div className="mt-12 grid max-w-md grid-cols-2 gap-3">
            <div
              style={{ '--delay': '250ms' } as React.CSSProperties}
              className="animate-enter-up glass-surface-subtle rounded-2xl p-4 transition-transform duration-300 hover:-translate-y-0.5"
            >
              <p className="font-mono text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">01</p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Log every decision</p>
            </div>
            <div
              style={{ '--delay': '320ms' } as React.CSSProperties}
              className="animate-enter-up glass-surface-subtle rounded-2xl p-4 transition-transform duration-300 hover:-translate-y-0.5"
            >
              <p className="font-mono text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">02</p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Review the pattern</p>
            </div>
          </div>
        </aside>

        <main className="mx-auto w-full max-w-md lg:max-w-md">
          <Link href="/" className="mb-9 flex items-center justify-center gap-3 transition-opacity hover:opacity-80 lg:hidden">
            <span className="glass-surface-subtle inline-flex rounded-xl p-1">
              <BrandLogo size="md" />
            </span>
            <span className="text-2xl font-semibold tracking-tight">Ledgely</span>
          </Link>
          {children}
          <Link
            href="/"
            className="mx-auto mt-5 flex w-fit items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-zinc-500 transition hover:bg-black/[0.05] hover:text-zinc-950 focus:outline-none focus:ring-2 focus:ring-black/15 dark:text-zinc-400 dark:hover:bg-white/[0.07] dark:hover:text-white dark:focus:ring-white/20"
          >
            <span aria-hidden="true" className="text-base leading-none">←</span>
            Back to home
          </Link>
        </main>
      </div>
    </div>
  );
}
