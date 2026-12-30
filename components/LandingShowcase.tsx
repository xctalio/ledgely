'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import { ThemeToggle } from '@/app/(dashboard)/theme-toggle';

type PreviewRange = '7d' | '30d' | '90d';

interface RangeDataset {
  label: string;
  winRate: number;
  winRateDelta: string;
  avgR: number;
  totalTrades: number;
  netR: number;
  points: { x: number; y: number; date: string; r: string }[];
  path: string;
  areaPath: string;
  lastTrade: {
    badge: string;
    pair: string;
    meta: string;
    result: string;
  };
  streakLabel: string;
}

const PREVIEW_DATASETS: Record<PreviewRange, RangeDataset> = {
  '7d': {
    label: '7 hari',
    winRate: 66.7,
    winRateDelta: '+5.1%',
    avgR: 1.42,
    totalTrades: 12,
    netR: 3.85,
    points: [
      { x: 0, y: 118, date: '24 Jun', r: '+0.4R' },
      { x: 96, y: 102, date: '25 Jun', r: '+1.1R' },
      { x: 192, y: 109, date: '26 Jun', r: '+0.8R' },
      { x: 288, y: 74, date: '27 Jun', r: '+2.0R' },
      { x: 384, y: 58, date: '29 Jun', r: '+2.6R' },
      { x: 480, y: 24, date: '30 Jun', r: '+3.85R' },
    ],
    path: 'M0 118 C42 114 58 100 96 102 S154 114 192 109 S248 80 288 74 S342 64 384 58 S440 34 480 24',
    areaPath:
      'M0 118 C42 114 58 100 96 102 S154 114 192 109 S248 80 288 74 S342 64 384 58 S440 34 480 24 V150 H0Z',
    lastTrade: {
      badge: 'X',
      pair: 'XAU/USD',
      meta: 'Short · Setup valid',
      result: '+2.1R',
    },
    streakLabel: 'Discipline · 96%',
  },
  '30d': {
    label: '30 hari',
    winRate: 62.5,
    winRateDelta: '+4.2%',
    avgR: 1.24,
    totalTrades: 48,
    netR: 8.24,
    points: [
      { x: 0, y: 126, date: '1 Jun', r: '+0.5R' },
      { x: 121, y: 88, date: '10 Jun', r: '+2.4R' },
      { x: 244, y: 68, date: '18 Jun', r: '+4.1R' },
      { x: 363, y: 45, date: '24 Jun', r: '+6.0R' },
      { x: 480, y: 12, date: '30 Jun', r: '+8.24R' },
    ],
    path: 'M0 126 C28 120 34 100 62 106 S98 111 121 88 S154 96 181 77 S218 86 244 68 S278 76 302 51 S338 67 363 45 S397 52 420 27 S456 35 480 12',
    areaPath:
      'M0 126 C28 120 34 100 62 106 S98 111 121 88 S154 96 181 77 S218 86 244 68 S278 76 302 51 S338 67 363 45 S397 52 420 27 S456 35 480 12 V150 H0Z',
    lastTrade: {
      badge: 'E',
      pair: 'EUR/USD',
      meta: 'Long · Sesuai plan',
      result: '+1.8R',
    },
    streakLabel: 'Rule streak · 12',
  },
  '90d': {
    label: '90 hari',
    winRate: 59.8,
    winRateDelta: '+7.6%',
    avgR: 1.31,
    totalTrades: 134,
    netR: 21.6,
    points: [
      { x: 0, y: 132, date: '1 Apr', r: '+1.2R' },
      { x: 120, y: 108, date: '22 Apr', r: '+5.4R' },
      { x: 240, y: 80, date: '15 Mei', r: '+10.8R' },
      { x: 360, y: 42, date: '6 Jun', r: '+16.5R' },
      { x: 480, y: 10, date: '30 Jun', r: '+21.6R' },
    ],
    path: 'M0 132 C40 124 75 116 120 108 S195 94 240 80 S312 58 360 42 S428 22 480 10',
    areaPath:
      'M0 132 C40 124 75 116 120 108 S195 94 240 80 S312 58 360 42 S428 22 480 10 V150 H0Z',
    lastTrade: {
      badge: 'B',
      pair: 'BTC/USDT',
      meta: 'Long · Breakout retest',
      result: '+3.2R',
    },
    streakLabel: 'Consistency · 92%',
  },
};

const FEATURES = [
  {
    number: '01',
    title: 'Catat tanpa ribet',
    description:
      'Simpan setup, posisi, risiko, dan catatan di balik setiap keputusan dalam satu workspace bersih.',
  },
  {
    number: '02',
    title: 'Lihat pola dengan jelas',
    description:
      'Pantau win rate, rata-rata R, dan akumulasi hasil dari waktu ke waktu tanpa spreadsheet.',
  },
  {
    number: '03',
    title: 'Review dengan terarah',
    description:
      'Temukan eksekusi yang sudah solid dan apa yang perlu diperbaiki pada sesi berikutnya.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: 'Step 01',
    title: 'Log setiap eksekusi',
    description: 'Catat pair, arah posisi, risiko, hasil, dan lampiran chart begitu trade selesai.',
  },
  {
    step: 'Step 02',
    title: 'Tinjau statistik inti',
    description: 'Lihat kurva performa dan distribusi win, loss, serta breakeven secara instan.',
  },
  {
    step: 'Step 03',
    title: 'Pertajam disiplin',
    description: 'Ubah catatan refleksi menjadi kebiasaan trading yang lebih tenang dan terukur.',
  },
];

const MARQUEE_ITEMS = [
  'WIN RATE',
  'R-MULTIPLE',
  'EXECUTION SCORE',
  'RISK DISCIPLINE',
  'TRADE REVIEW',
  'CLEAR EDGE',
  'LOW VISUAL NOISE',
];

function ScrollReveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[transform,opacity,filter] ${
        visible
          ? 'translate-y-0 scale-100 opacity-100 blur-0'
          : 'translate-y-6 scale-[0.985] opacity-0 blur-[4px]'
      } ${className}`}
    >
      {children}
    </div>
  );
}

function SpotlightGlassCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const handleMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setSpot({ x, y, active: true });
  };

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setSpot((prev) => ({ ...prev, active: false }))}
      className={`glass-surface glass-sheen group relative overflow-hidden rounded-2xl transition duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:border-black/20 dark:hover:border-white/25 ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${spot.x}% ${spot.y}%, rgba(161, 161, 170, 0.14), transparent 70%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </article>
  );
}

export function LandingShowcase() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  // Interactive preview card state
  const [activeRange, setActiveRange] = useState<PreviewRange>('30d');
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);
  const [animatedStats, setAnimatedStats] = useState({
    winRate: PREVIEW_DATASETS['30d'].winRate,
    avgR: PREVIEW_DATASETS['30d'].avgR,
    totalTrades: PREVIEW_DATASETS['30d'].totalTrades,
    netR: PREVIEW_DATASETS['30d'].netR,
  });

  // 3D tilt + spotlight state for hero preview
  const previewRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, spotX: 50, spotY: 30, active: false });
  const tweenFrameRef = useRef<number | null>(null);
  const currentStatsRef = useRef(animatedStats);

  useEffect(() => {
    currentStatsRef.current = animatedStats;
  }, [animatedStats]);

  useEffect(() => {
    let rafId: number | null = null;

    const updateScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;
      setScrollProgress(progress);
      setScrolled(scrollTop > 18);
      rafId = null;
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateScroll);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (tweenFrameRef.current !== null) window.cancelAnimationFrame(tweenFrameRef.current);
    };
  }, []);

  const handleRangeChange = (nextRange: PreviewRange) => {
    if (nextRange === activeRange) return;
    setActiveRange(nextRange);
    setHoveredPointIndex(null);

    if (tweenFrameRef.current !== null) {
      window.cancelAnimationFrame(tweenFrameRef.current);
    }

    const from = currentStatsRef.current;
    const to = PREVIEW_DATASETS[nextRange];
    const duration = 520;
    let startTime: number | null = null;

    const step = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);

      const nextValues = {
        winRate: from.winRate + (to.winRate - from.winRate) * eased,
        avgR: from.avgR + (to.avgR - from.avgR) * eased,
        totalTrades: Math.round(from.totalTrades + (to.totalTrades - from.totalTrades) * eased),
        netR: from.netR + (to.netR - from.netR) * eased,
      };
      setAnimatedStats(nextValues);

      if (elapsed < 1) {
        tweenFrameRef.current = window.requestAnimationFrame(step);
      } else {
        tweenFrameRef.current = null;
      }
    };

    tweenFrameRef.current = window.requestAnimationFrame(step);
  };

  const handlePreviewMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = previewRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (event.clientX - rect.left) / rect.width;
    const ny = (event.clientY - rect.top) / rect.height;
    setTilt({
      rotateX: (0.5 - ny) * 7,
      rotateY: (nx - 0.5) * 7,
      spotX: nx * 100,
      spotY: ny * 100,
      active: true,
    });
  };

  const resetPreviewTilt = () => {
    setTilt((prev) => ({ ...prev, rotateX: 0, rotateY: 0, active: false }));
    setHoveredPointIndex(null);
  };

  const dataset = PREVIEW_DATASETS[activeRange];
  const inspectedPoint =
    hoveredPointIndex !== null ? dataset.points[hoveredPointIndex] : dataset.points.at(-1)!;

  return (
    <main className="landing-liquid relative isolate min-h-screen overflow-x-clip bg-[#f4f4f6] text-zinc-950 transition-colors duration-300 dark:bg-[#050506] dark:text-zinc-50">
      {/* Animated monochrome ambient orbs & architectural grid */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="monochrome-grid absolute inset-0 opacity-80 [mask-image:radial-gradient(ellipse_at_top,black_32%,transparent_80%)]" />
        <div className="liquid-orb liquid-orb-violet absolute -right-32 top-20 h-[34rem] w-[34rem] rounded-full" />
        <div className="liquid-orb liquid-orb-blue absolute -left-40 top-[38rem] h-[30rem] w-[30rem] rounded-full" />
        <div className="liquid-orb liquid-orb-rose absolute bottom-20 right-[18%] h-[26rem] w-[26rem] rounded-full" />
        <div className="animate-float-slow absolute -left-36 -top-40 h-[32rem] w-[32rem] rounded-full bg-zinc-950/[0.06] blur-[120px] dark:bg-white/[0.085]" />
        <div className="animate-float-reverse absolute -right-28 top-32 h-[30rem] w-[30rem] rounded-full bg-zinc-900/[0.05] blur-[130px] dark:bg-white/[0.055]" />
        <div className="animate-float-slow absolute bottom-8 left-1/3 h-80 w-80 rounded-full bg-zinc-800/[0.045] blur-[110px] dark:bg-white/[0.04]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-5 sm:px-8 sm:pt-7">
        {/* Sticky frosted glass header with scroll progress bar */}
        <header
          data-scrolled={scrolled}
          className={`glass-nav liquid-glass sticky top-4 z-40 overflow-hidden rounded-2xl px-4 transition-all duration-300 sm:px-5 ${
            scrolled ? 'py-2.5' : 'py-3'
          }`}
        >
          <div className="flex items-center justify-between gap-4">
            <Link href="/" className="group flex items-center gap-2.5 transition-opacity hover:opacity-85">
              <span className="transition-transform duration-300 group-hover:scale-105">
                <BrandLogo size="sm" />
              </span>
              <span className="text-base font-semibold tracking-tight">Ledgely</span>
            </Link>

            <nav
              aria-label="Navigasi utama"
              className="hidden items-center gap-8 text-sm text-zinc-600 dark:text-zinc-400 md:flex"
            >
              {[
                { href: '#fitur', label: 'Fitur' },
                { href: '#cara-kerja', label: 'Cara kerja' },
                { href: '#mulai', label: 'Mulai' },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="relative py-1 transition-colors hover:text-zinc-950 dark:hover:text-white after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-full after:origin-left after:scale-x-0 after:bg-zinc-950 after:transition-transform after:duration-300 hover:after:scale-x-100 dark:after:bg-white"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <ThemeToggle compact />
              <Link
                href="/login"
                className="rounded-xl px-3 py-2 text-sm font-medium text-zinc-700 transition-all duration-200 hover:bg-black/[0.05] hover:text-zinc-950 active:scale-[0.98] dark:text-zinc-300 dark:hover:bg-white/[0.08] dark:hover:text-white sm:px-4"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="glass-sheen liquid-primary rounded-xl px-4 py-2 text-sm font-semibold shadow-lg shadow-black/15 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
              >
                Mulai gratis
              </Link>
            </div>
          </div>

          {/* Scroll progress hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-black/[0.04] dark:bg-white/[0.06]"
          >
            <div
              className="h-full origin-left bg-zinc-950 transition-transform duration-75 dark:bg-white"
              style={{ transform: `scaleX(${scrollProgress})` }}
            />
          </div>
        </header>

        {/* Hero Section */}
        <section className="grid items-center gap-14 pb-16 pt-14 sm:pb-20 sm:pt-20 lg:grid-cols-[1fr_0.96fr] lg:gap-12 lg:pt-24">
          <div className="max-w-2xl">
            <div
              style={{ '--delay': '40ms' } as React.CSSProperties}
              className="animate-enter-up glass-surface-subtle inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              <span className="relative flex h-2 w-2 items-center justify-center">
                <span className="animate-ping-slow absolute inline-flex h-full w-full rounded-full bg-zinc-950 dark:bg-white" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-zinc-950 dark:bg-white" />
              </span>
              Jurnal trading minimalis
            </div>

            <h1 className="mt-7 max-w-2xl text-5xl font-semibold leading-[1.04] tracking-[-0.055em] text-zinc-950 dark:text-white sm:text-6xl lg:text-[4.5rem]">
              <span
                style={{ '--delay': '110ms' } as React.CSSProperties}
                className="animate-enter-up block"
              >
                Trading lebih
              </span>
              <span
                style={{ '--delay': '190ms' } as React.CSSProperties}
                className="animate-enter-up animate-shimmer-text block bg-gradient-to-r from-zinc-950 via-zinc-500 to-zinc-950 bg-clip-text text-transparent dark:from-white dark:via-zinc-400 dark:to-white"
              >
                terarah.
              </span>
              <span
                style={{ '--delay': '270ms' } as React.CSSProperties}
                className="animate-enter-up block"
              >
                Satu trade sekali waktu.
              </span>
            </h1>

            <p
              style={{ '--delay': '350ms' } as React.CSSProperties}
              className="animate-enter-up mt-6 max-w-xl text-base leading-7 text-zinc-600 dark:text-zinc-400 sm:text-lg sm:leading-8"
            >
              Catat keputusan, pahami pola eksekusi, dan bangun konsistensi dengan tampilan bersih
              bebas distraksi.
            </p>

            <div
              style={{ '--delay': '430ms' } as React.CSSProperties}
              className="animate-enter-up mt-8 flex flex-col gap-3 sm:flex-row"
            >
              <Link
                href="/register"
                className="glass-sheen liquid-primary group inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold shadow-[0_14px_34px_rgba(0,0,0,0.2)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 active:scale-[0.98]"
              >
                Buat jurnal gratis
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>
              <a
                href="#fitur"
                className="glass-button inline-flex items-center justify-center rounded-xl px-5 py-3.5 text-sm font-semibold"
              >
                Kenali fiturnya
              </a>
            </div>

            <div
              style={{ '--delay': '510ms' } as React.CSSProperties}
              className="animate-enter-up mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-500 dark:text-zinc-400"
            >
              <span className="inline-flex items-center gap-2">
                <span className="font-semibold text-zinc-950 dark:text-white">✓</span>
                Gratis untuk memulai
              </span>
              <span className="hidden h-1 w-1 rounded-full bg-zinc-300 dark:bg-zinc-700 sm:block" />
              <span>Fokus pada proses &amp; review</span>
              <span className="hidden h-1 w-1 rounded-full bg-zinc-300 dark:bg-zinc-700 sm:block" />
              <span>Coba geser atau klik pratinjau →</span>
            </div>
          </div>

          {/* Interactive 3D Tilt & Spotlight Glass Preview */}
          <div
            style={{ '--delay': '240ms', perspective: '1200px' } as React.CSSProperties}
            className="animate-enter-scale relative mx-auto w-full max-w-xl lg:ml-auto"
          >
            {/* Ambient halo behind preview */}
            <div
              aria-hidden="true"
              className="animate-float-slow absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-black/[0.08] via-transparent to-black/[0.04] blur-2xl dark:from-white/[0.14] dark:via-white/[0.03] dark:to-white/[0.08]"
            />

            {/* Floating subtle secondary glass chip */}
            <div
              aria-hidden="true"
              className="animate-float-card glass-surface absolute -left-4 -top-4 z-20 hidden items-center gap-2 rounded-xl px-3 py-2 text-[11px] font-medium text-zinc-800 shadow-lg dark:text-zinc-200 lg:flex"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-zinc-950 dark:bg-white" />
              <span>{dataset.streakLabel}</span>
            </div>

            <div
              ref={previewRef}
              onMouseMove={handlePreviewMove}
              onMouseLeave={resetPreviewTilt}
              style={{
                transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
                transition: tilt.active
                  ? 'transform 120ms ease-out'
                  : 'transform 500ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="glass-surface liquid-glass relative overflow-hidden rounded-[2rem] p-3 will-change-transform sm:p-4"
            >
              {/* Specular cursor spotlight across the glass frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: tilt.active ? 1 : 0,
                  background: `radial-gradient(420px circle at ${tilt.spotX}% ${tilt.spotY}%, rgba(161, 161, 170, 0.16), transparent 65%)`,
                }}
              />

              {/* Top edge light sweep */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden"
              >
                <div className="animate-border-beam h-full w-1/2 bg-gradient-to-r from-transparent via-black/40 to-transparent dark:via-white/60" />
              </div>

              <div className="glass-surface-subtle liquid-glass-inset relative rounded-[1.45rem] p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-zinc-950/30 dark:bg-white/35" />
                      <span className="h-2 w-2 rounded-full bg-zinc-950/20 dark:bg-white/20" />
                      <span className="h-2 w-2 rounded-full bg-zinc-950/10 dark:bg-white/10" />
                      <p className="ml-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        Pratinjau interaktif
                      </p>
                    </div>
                    <h2 className="mt-2 text-lg font-semibold tracking-tight text-zinc-950 dark:text-white">
                      Ringkasan performa
                    </h2>
                  </div>

                  {/* Interactive Timeframe Pills */}
                  <div
                    role="tablist"
                    aria-label="Pilih rentang pratinjau"
                    className="glass-surface-subtle inline-flex items-center gap-1 rounded-xl p-1"
                  >
                    {(['7d', '30d', '90d'] as PreviewRange[]).map((range) => (
                      <button
                        key={range}
                        type="button"
                        role="tab"
                        aria-selected={activeRange === range}
                        onClick={() => handleRangeChange(range)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all duration-200 ${
                          activeRange === range
                            ? 'bg-zinc-950 text-white shadow-sm dark:bg-white dark:text-zinc-950'
                            : 'text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'
                        }`}
                      >
                        {range.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Animated Stat Tiles */}
                <div className="mt-5 grid grid-cols-3 gap-2.5">
                  <div className="glass-surface-subtle rounded-xl p-3 transition-transform duration-300 hover:-translate-y-0.5 sm:p-3.5">
                    <p className="truncate text-[10px] font-medium text-zinc-500 dark:text-zinc-400 sm:text-xs">
                      Win rate
                    </p>
                    <p className="mt-2 font-mono text-base font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-lg">
                      {animatedStats.winRate.toFixed(1)}%
                    </p>
                    <p className="mt-1 text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                      {dataset.winRateDelta}
                    </p>
                  </div>

                  <div className="glass-surface-subtle rounded-xl p-3 transition-transform duration-300 hover:-translate-y-0.5 sm:p-3.5">
                    <p className="truncate text-[10px] font-medium text-zinc-500 dark:text-zinc-400 sm:text-xs">
                      Rata-rata R
                    </p>
                    <p className="mt-2 font-mono text-base font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-lg">
                      +{animatedStats.avgR.toFixed(2)}R
                    </p>
                    <p className="mt-1 text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                      {dataset.label}
                    </p>
                  </div>

                  <div className="glass-surface-subtle rounded-xl p-3 transition-transform duration-300 hover:-translate-y-0.5 sm:p-3.5">
                    <p className="truncate text-[10px] font-medium text-zinc-500 dark:text-zinc-400 sm:text-xs">
                      Total trade
                    </p>
                    <p className="mt-2 font-mono text-base font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-lg">
                      {animatedStats.totalTrades}
                    </p>
                    <p className="mt-1 text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                      {dataset.label}
                    </p>
                  </div>
                </div>

                {/* Animated Interactive SVG Equity Curve */}
                <div className="glass-surface-subtle mt-3 rounded-xl p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        {hoveredPointIndex !== null ? `Posisi · ${inspectedPoint.date}` : 'Akumulasi hasil'}
                      </p>
                      <p className="mt-1 font-mono text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                        {hoveredPointIndex !== null
                          ? inspectedPoint.r
                          : `+${animatedStats.netR.toFixed(2)}R`}
                      </p>
                    </div>
                    <span className="rounded-lg border border-black/10 bg-black/[0.04] px-2.5 py-1 text-[11px] font-medium text-zinc-700 dark:border-white/15 dark:bg-white/[0.08] dark:text-zinc-200">
                      {dataset.label}
                    </span>
                  </div>

                  <div className="relative mt-4">
                    <svg
                      key={activeRange}
                      viewBox="0 0 480 150"
                      className="h-32 w-full overflow-visible text-zinc-950 dark:text-white"
                      role="img"
                      aria-label="Grafik contoh akumulasi hasil trading"
                      preserveAspectRatio="none"
                    >
                      <defs>
                        <linearGradient id="bw-chart-fill" x1="0" x2="0" y1="0" y2="1">
                          <stop offset="0%" stopColor="currentColor" stopOpacity="0.2" />
                          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                        </linearGradient>
                      </defs>

                      <line
                        x1="0"
                        y1="130"
                        x2="480"
                        y2="130"
                        stroke="currentColor"
                        strokeOpacity="0.12"
                        strokeDasharray="4 4"
                        strokeWidth="1"
                      />

                      {hoveredPointIndex !== null && (
                        <line
                          x1={inspectedPoint.x}
                          y1="0"
                          x2={inspectedPoint.x}
                          y2="144"
                          stroke="currentColor"
                          strokeOpacity="0.22"
                          strokeDasharray="3 3"
                          strokeWidth="1"
                        />
                      )}

                      <path
                        d={dataset.areaPath}
                        fill="url(#bw-chart-fill)"
                        className="animate-area-fade"
                      />
                      <path
                        d={dataset.path}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        className="animate-draw-line"
                        style={{ '--delay': '120ms' } as React.CSSProperties}
                      />

                      {/* Interactive hover hotspots along the curve */}
                      {dataset.points.map((pt, idx) => {
                        const isLast = idx === dataset.points.length - 1;
                        const isFocused = hoveredPointIndex === idx || (hoveredPointIndex === null && isLast);
                        return (
                          <g key={`${activeRange}-${pt.date}`}>
                            {isFocused && (
                              <circle
                                cx={pt.x}
                                cy={pt.y}
                                r="8"
                                className="animate-ping-slow fill-zinc-950/35 dark:fill-white/40"
                              />
                            )}
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r={isFocused ? 5 : 3}
                              className={`transition-all duration-200 ${
                                isFocused
                                  ? 'fill-zinc-950 stroke-white dark:fill-white dark:stroke-zinc-950'
                                  : 'fill-zinc-950/30 stroke-transparent dark:fill-white/30'
                              }`}
                              strokeWidth="2.5"
                            />
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r="22"
                              fill="transparent"
                              className="cursor-pointer"
                              onMouseEnter={() => setHoveredPointIndex(idx)}
                            />
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  <div className="mt-1 flex justify-between font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                    {dataset.points
                      .filter((_, i) => i === 0 || i === Math.floor(dataset.points.length / 2) || i === dataset.points.length - 1)
                      .map((pt) => (
                        <span key={pt.date}>{pt.date}</span>
                      ))}
                  </div>
                </div>

                {/* Live Transitioning Trade Row */}
                <div
                  key={`trade-${activeRange}`}
                  className="animate-enter-up glass-surface-subtle mt-3 flex items-center justify-between rounded-xl px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 bg-zinc-950 text-xs font-semibold text-white dark:border-white/15 dark:bg-white dark:text-zinc-950">
                      {dataset.lastTrade.badge}
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {dataset.lastTrade.pair}
                      </p>
                      <p className="mt-0.5 text-[10px] text-zinc-500 dark:text-zinc-400">
                        {dataset.lastTrade.meta}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-lg border border-black/10 bg-black/[0.04] px-2.5 py-1 font-mono text-xs font-semibold text-zinc-950 dark:border-white/15 dark:bg-white/[0.08] dark:text-white">
                    {dataset.lastTrade.result}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Infinite Monochrome Glass Marquee Strip */}
        <div
          aria-hidden="true"
          className="glass-surface-subtle my-4 overflow-hidden rounded-2xl py-3.5 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
        >
          <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, index) => (
              <span
                key={`${item}-${index}`}
                className="inline-flex items-center gap-8 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-500 dark:text-zinc-400"
              >
                <span>{item}</span>
                <span className="h-1 w-1 rounded-full bg-zinc-400 dark:bg-zinc-600" />
              </span>
            ))}
          </div>
        </div>

        {/* Features Grid with Scroll Reveal & Cursor Spotlight */}
        <section id="fitur" className="scroll-mt-28 py-16 sm:py-20">
          <ScrollReveal>
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-500 dark:text-zinc-400">
                Lebih dari sekadar catatan
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
                Ruang yang tenang untuk berkembang.
              </h2>
              <p className="mt-4 text-sm leading-6 text-zinc-600 dark:text-zinc-400 sm:text-base">
                Semua yang kamu butuhkan untuk meninjau proses trading, tanpa hal yang mengganggu fokus.
              </p>
            </div>
          </ScrollReveal>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {FEATURES.map((feature, index) => (
              <ScrollReveal key={feature.number} delay={index * 110}>
                <SpotlightGlassCard className="liquid-glass-card h-full p-6">
                  <span className="glass-surface-subtle flex h-10 w-10 items-center justify-center rounded-xl font-mono text-xs font-semibold text-zinc-950 transition-all duration-300 group-hover:scale-105 group-hover:bg-zinc-950 group-hover:text-white dark:text-white dark:group-hover:bg-white dark:group-hover:text-zinc-950">
                    {feature.number}
                  </span>
                  <h3 className="mt-5 text-lg font-semibold tracking-tight text-zinc-950 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                    {feature.description}
                  </p>
                </SpotlightGlassCard>
              </ScrollReveal>
            ))}
          </div>
        </section>

        {/* Workflow Steps with Animated Connector + CTA Monolith */}
        <section id="cara-kerja" className="scroll-mt-28 py-10 sm:py-14">
          <div className="relative">
            {/* Subtle connecting rail behind workflow cards on desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[16%] right-[16%] top-7 hidden h-px bg-gradient-to-r from-black/10 via-black/25 to-black/10 dark:from-white/10 dark:via-white/30 dark:to-white/10 md:block"
            />
            <div className="grid gap-4 md:grid-cols-3">
              {WORKFLOW_STEPS.map((item, index) => (
                <ScrollReveal key={item.step} delay={index * 120}>
                  <div className="glass-surface-subtle liquid-glass-card group relative h-full rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 hover:border-black/15 dark:hover:border-white/20 sm:p-6">
                    <div className="flex items-center justify-between">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
                        {item.step}
                      </p>
                      <span className="h-2 w-2 rounded-full bg-zinc-950/25 transition-all duration-300 group-hover:scale-125 group-hover:bg-zinc-950 dark:bg-white/25 dark:group-hover:bg-white" />
                    </div>
                    <h3 className="mt-3 text-base font-semibold tracking-tight text-zinc-950 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-5 text-zinc-600 dark:text-zinc-400 sm:text-sm sm:leading-6">
                      {item.description}
                    </p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>

          <ScrollReveal delay={160}>
            <div
              id="mulai"
              className="liquid-cta relative mt-8 scroll-mt-28 overflow-hidden rounded-[2rem] border p-7 text-white shadow-[0_32px_90px_rgba(0,0,0,0.22)] backdrop-blur-2xl sm:p-10 lg:p-12"
            >
              <div
                aria-hidden="true"
                className="animate-float-slow pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-white/10 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden"
              >
                <div className="animate-border-beam h-full w-1/2 bg-gradient-to-r from-transparent via-white/60 to-transparent" />
              </div>
              <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
                <div className="max-w-2xl">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-400">
                    Mulai dari langkah kecil
                  </p>
                  <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                    Proses yang lebih baik dimulai dari satu review.
                  </h2>
                  <p className="mt-4 text-sm leading-6 text-zinc-300 sm:text-base">
                    Bangun kebiasaan mencatat dan belajar dari keputusanmu sendiri, satu sesi demi satu sesi.
                  </p>
                </div>
                <Link
                  href="/register"
                  className="glass-sheen group inline-flex items-center justify-center gap-2 self-start rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-zinc-950 shadow-lg shadow-white/10 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:bg-zinc-200 active:scale-[0.98] lg:self-center"
                >
                  Mulai jurnalmu
                  <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* Minimal Footer */}
        <ScrollReveal>
          <footer className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-black/[0.08] py-7 text-xs text-zinc-500 dark:border-white/[0.08] dark:text-zinc-400 sm:flex-row">
            <Link href="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
              <BrandLogo size="sm" />
              <span className="font-semibold text-zinc-950 dark:text-white">Ledgely</span>
            </Link>
            <p>Jurnal trading minimalis untuk proses yang lebih terarah.</p>
            <div className="flex items-center gap-4">
              <Link href="/login" className="transition hover:text-zinc-950 dark:hover:text-white">
                Masuk ke akun
              </Link>
              <Link href="/register" className="font-medium text-zinc-950 transition hover:underline dark:text-white">
                Daftar
              </Link>
            </div>
          </footer>
        </ScrollReveal>
      </div>
    </main>
  );
}
