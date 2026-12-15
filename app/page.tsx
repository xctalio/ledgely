import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { BrandLogo } from '@/components/BrandLogo';

const metrics = [
  { value: '12.4k+', label: 'trades logged' },
  { value: '94%', label: 'traders stay consistent' },
  { value: '3.2x', label: 'faster reviews' },
];

const features = [
  {
    title: 'Log trades without the friction',
    description: 'Capture your setup, entry, exit, and outcome in just a few clicks.',
    icon: '⚡',
  },
  {
    title: 'See the patterns that actually happen',
    description: 'Track win rate, average R, and performance trends without a spreadsheet.',
    icon: '📈',
  },
  {
    title: 'Review with a clear head',
    description: 'Understand the decisions that drive profit and what to improve next session.',
    icon: '🧭',
  },
];

const checklist = [
  'A clean, searchable trade history',
  'A performance dashboard that stays focused',
  'Focus on decisions, not raw data',
];

export default async function RootPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect('/dashboard');
  }

  return (
    <main className="min-h-screen bg-[#f7f5f2] text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <div className="mx-auto max-w-7xl px-5 pb-16 pt-6 sm:px-6 lg:px-8">
        <header className="rounded-full border border-zinc-200 bg-white/80 px-4 py-3 shadow-[0_10px_30px_rgba(24,24,27,0.04)] backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/75">
          <div className="flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-3">
              <BrandLogo size="sm" className="rounded-full" />
              <div>
                <p className="text-sm font-semibold tracking-tight">Ledgely</p>
              </div>
            </Link>

            <nav className="hidden items-center gap-6 text-sm text-zinc-600 md:flex dark:text-zinc-300">
              <a href="#fitur" className="transition hover:text-zinc-950 dark:hover:text-white">
                Fitur
              </a>
                <a href="#why-ledgely" className="transition hover:text-zinc-950 dark:hover:text-white">
                Why Ledgely
              </a>
                <a href="#pricing" className="transition hover:text-zinc-950 dark:hover:text-white">
                Pricing
              </a>
            </nav>

            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-zinc-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                Sign up
              </Link>
            </div>
          </div>
        </header>

        <section className="relative overflow-hidden pb-10 pt-14 sm:pt-20 lg:pt-24">
          <div className="absolute inset-x-0 top-8 -z-10 mx-auto h-72 w-72 rounded-full bg-[#d9d3c7]/80 blur-3xl dark:bg-zinc-800/80" />

          <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <span className="inline-flex items-center rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                A trading journal built for serious traders
              </span>

              <h1 className="mt-6 text-4xl font-black tracking-[-0.06em] text-zinc-950 sm:text-5xl lg:text-6xl dark:text-white">
                Log trades. Review clearly. Trade with consistency.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-zinc-600 dark:text-zinc-300">
                Ledgely helps you log every execution, understand performance over time, and learn from your trading decisions without relying on a messy spreadsheet.
              </p>

              <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center rounded-full bg-zinc-950 px-6 py-3 text-base font-semibold text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  Get started
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center rounded-full border border-zinc-200 bg-white px-6 py-3 text-base font-semibold text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  Sign in
                </Link>
              </div>

              <div id="why-ledgely" className="mt-10 grid gap-4 sm:grid-cols-3">
                {metrics.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-[0_8px_24px_rgba(24,24,27,0.04)] dark:border-zinc-800 dark:bg-zinc-900/80"
                  >
                    <p className="text-2xl font-black tracking-tight text-zinc-950 dark:text-white">{item.value}</p>
                    <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-300">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="rounded-[2rem] border border-zinc-200 bg-white p-4 shadow-[0_25px_80px_rgba(24,24,27,0.12)] dark:border-zinc-800 dark:bg-zinc-900">
                <div className="rounded-[1.5rem] border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/70">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
                        Overview
                      </p>
                      <h2 className="mt-2 text-xl font-semibold text-zinc-900 dark:text-white">Performance</h2>
                    </div>
                    <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
                      +12.4R
                    </span>
                  </div>

                  <div className="mt-6 space-y-3">
                    {[
                      { label: 'Win rate', value: '61.5%' },
                      { label: 'Avg R', value: '+0.82R' },
                      { label: 'Total trades', value: '184' },
                    ].map((item) => (
                      <div key={item.label} className="rounded-2xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="flex items-center justify-between text-sm text-zinc-500 dark:text-zinc-400">
                          <span>{item.label}</span>
                          <span className="font-semibold text-zinc-900 dark:text-white">{item.value}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 rounded-2xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="mb-2 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                      <span>Profit trend</span>
                      <span>30D</span>
                    </div>
                    <svg viewBox="0 0 220 80" className="h-20 w-full" preserveAspectRatio="none" aria-label="Profit chart">
                      <path d="M0,62 C30,40, 60,44, 90,30 S150,12, 180,20 S210,10, 220,8" fill="none" stroke="#18181b" strokeWidth="2.5" strokeLinecap="round" className="dark:stroke-white" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="fitur" className="py-12 sm:py-16">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500">Why traders use Ledgely</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
              A trading journal that actually helps you learn.
            </h2>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {features.map((feature) => (
              <article
                key={feature.title}
                className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-[0_12px_35px_rgba(24,24,27,0.04)] transition hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(24,24,27,0.06)] dark:border-zinc-800 dark:bg-zinc-900/80"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-950 text-2xl text-white dark:bg-white dark:text-zinc-950">
                  {feature.icon}
                </div>
                <h3 className="mt-5 text-xl font-semibold text-zinc-950 dark:text-white">{feature.title}</h3>
                <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-300">{feature.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-[2rem] border border-zinc-200 bg-zinc-950 p-8 text-white shadow-[0_30px_90px_rgba(24,24,27,0.22)] dark:border-zinc-800 sm:p-12">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-400">Why it matters</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Not every trade has to be great. What matters is learning from every execution.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-7 text-zinc-300">
                With a consistent journal, you can spot patterns, evaluate your process, and build a stronger trading plan over time.
              </p>
            </div>

            <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-6">
              <ul className="space-y-4 text-sm text-zinc-200">
                {checklist.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/15 text-[11px] text-emerald-300">
                      ✓
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="pricing" className="py-14">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500">Start simple</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Free to start. Ready when you get serious.
            </h2>
          </div>

          <div className="mx-auto mt-8 max-w-md rounded-[2rem] border border-zinc-200 bg-white p-8 shadow-[0_12px_35px_rgba(24,24,27,0.05)] dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Starter plan</p>
            <div className="mt-3 flex items-end gap-2">
              <span className="text-4xl font-black tracking-tight text-zinc-950 dark:text-white">Rp0</span>
              <span className="pb-1 text-sm text-zinc-500 dark:text-zinc-400">/ bulan</span>
            </div>

            <ul className="mt-6 space-y-3 text-sm text-zinc-600 dark:text-zinc-300">
              <li>• Unlimited trade logging</li>
              <li>• Core performance dashboard</li>
              <li>• Clear trading performance reviews</li>
            </ul>

            <Link
              href="/register"
              className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-zinc-950 px-5 py-3 font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              Create a free account
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
