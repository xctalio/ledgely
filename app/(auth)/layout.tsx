import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-zinc-950 text-white">
      <div className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:linear-gradient(to_bottom,black,transparent_75%)]" />
      <div className="pointer-events-none absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-zinc-700/20 blur-[100px]" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl items-center gap-16 px-5 py-10 sm:px-8 lg:px-12">
        <aside className="hidden flex-1 lg:block">
            <Link href="/" className="mb-14 flex w-fit items-center gap-3 transition-opacity hover:opacity-80">
            <BrandLogo size="lg" variant="light" className="border border-white/15 shadow-2xl shadow-white/10" />
              <span className="text-2xl font-semibold tracking-tight">Ledgely</span>
            </Link>

          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-zinc-500">
            Trading journal
          </p>
          <h1 className="max-w-lg text-5xl font-semibold leading-[1.05] tracking-[-0.04em] text-zinc-100">
            Trade with more clarity.
          </h1>
          <p className="mt-6 max-w-md text-sm leading-6 text-zinc-400">
            A calm workspace to log decisions, understand performance,
            and build a more consistent trading process.
          </p>

          <div className="mt-12 grid max-w-md grid-cols-2 gap-3">
            <div className="border-l border-zinc-700 pl-4">
              <p className="text-2xl font-semibold tracking-tight text-zinc-200">01</p>
              <p className="mt-1 text-xs text-zinc-500">Log every decision</p>
            </div>
            <div className="border-l border-zinc-700 pl-4">
              <p className="text-2xl font-semibold tracking-tight text-zinc-200">02</p>
              <p className="mt-1 text-xs text-zinc-500">Review the pattern</p>
            </div>
          </div>
        </aside>

        <main className="mx-auto w-full max-w-md lg:max-w-md">
          <Link href="/" className="mb-9 flex items-center justify-center gap-3 transition-opacity hover:opacity-80 lg:hidden">
            <BrandLogo size="md" variant="light" className="shadow-lg shadow-white/10" />
            <span className="text-2xl font-semibold tracking-tight">Ledgely</span>
          </Link>
          {children}
          <Link
            href="/"
            className="mx-auto mt-5 flex w-fit items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-zinc-500 transition hover:bg-zinc-900 hover:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-white/20"
          >
            <span aria-hidden="true" className="text-base leading-none">←</span>
            Back to home
          </Link>
        </main>
      </div>
    </div>
  );
}
