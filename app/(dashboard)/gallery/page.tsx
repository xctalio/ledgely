'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ResultBadge } from '@/components/ResultBadge';
import { fetchTradeGallery, TradeGalleryItem } from '@/lib/trade-attachments';

type GalleryFilter = 'ALL' | 'IMAGE' | 'LINK';

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function GalleryPage() {
  const [items, setItems] = useState<TradeGalleryItem[]>([]);
  const [filter, setFilter] = useState<GalleryFilter>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<TradeGalleryItem | null>(null);

  useEffect(() => {
    if (!previewItem) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPreviewItem(null);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [previewItem]);

  useEffect(() => {
    let isMounted = true;

    fetchTradeGallery()
      .then((galleryItems) => {
        if (isMounted) setItems(galleryItems);
      })
      .catch((loadError: unknown) => {
        if (isMounted) setError(loadError instanceof Error ? loadError.message : 'Failed to load trade gallery.');
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredItems = useMemo(
    () => (filter === 'ALL' ? items : items.filter((item) => item.type === filter.toLowerCase())),
    [filter, items]
  );
  const imageCount = items.filter((item) => item.type === 'image').length;
  const linkCount = items.filter((item) => item.type === 'link').length;

  return (
    <div className="animate-in space-y-5 fade-in duration-300">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/trades" className="mb-3 inline-flex items-center gap-2 text-[11px] font-medium text-zinc-500 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white">
            <span aria-hidden="true">←</span> Back to journal
          </Link>
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-zinc-400 dark:text-zinc-500">
            Journal
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.035em] text-zinc-950 dark:text-white">
            Trade gallery
          </h1>
          <p className="mt-1.5 max-w-xl text-xs text-zinc-500 dark:text-zinc-400">
            Screenshots, references, and visual notes from your trading process.
          </p>
        </div>
        <Link
          href="/trades/new"
          className="glass-sheen inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white shadow-[0_10px_24px_rgba(0,0,0,0.14)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 active:scale-[0.98] dark:bg-white dark:text-zinc-950 dark:shadow-[0_10px_24px_rgba(255,255,255,0.08)] dark:hover:bg-zinc-200"
        >
          <span className="text-base leading-none">+</span> Log trade
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:max-w-lg">
        {[
          { label: 'Total items', value: items.length },
          { label: 'Screenshots', value: imageCount },
          { label: 'References', value: linkCount },
        ].map((stat, index) => (
          <div
            key={stat.label}
            style={{ '--delay': `${index * 60}ms` } as React.CSSProperties}
            className="animate-enter-up dashboard-card glass-surface px-3.5 py-3 transition-transform duration-300 hover:-translate-y-0.5"
          >
            <p className="relative z-10 text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {stat.label}
            </p>
            <p className="relative z-10 mt-1 font-mono text-lg font-semibold text-zinc-950 dark:text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-start justify-between gap-3 border-b border-black/[0.08] pb-3 dark:border-white/[0.08] sm:flex-row sm:items-center">
        <div>
          <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">Your collection</h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'} shown
          </p>
        </div>
        <div className="glass-surface-subtle flex w-full rounded-xl p-1 sm:w-auto">
          {(['ALL', 'IMAGE', 'LINK'] as GalleryFilter[]).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setFilter(option)}
              className={`flex-1 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition sm:flex-none ${
                filter === option
                  ? 'bg-zinc-950 text-white shadow-sm dark:bg-zinc-700 dark:text-zinc-100'
                  : 'text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              {option === 'ALL' ? 'All' : option === 'IMAGE' ? 'Images' : 'Links'}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="glass-surface rounded-2xl p-14 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Loading gallery...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-5 text-sm text-rose-600 backdrop-blur-xl dark:text-rose-400">
          {error}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="glass-surface rounded-2xl border-dashed px-6 py-16 text-center">
          <div className="glass-surface-subtle mx-auto flex h-12 w-12 items-center justify-center rounded-2xl text-zinc-500 dark:text-zinc-300">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 5a2 2 0 012-2h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm0 10l4-4 3 3 2-2 5 5M15 8h.01" />
            </svg>
          </div>
          <h2 className="mt-4 text-sm font-semibold text-zinc-950 dark:text-white">Your gallery is waiting</h2>
          <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-zinc-500 dark:text-zinc-400">
            Add screenshots or reference links while logging a trade, and they will appear here.
          </p>
          <Link
            href="/trades/new"
            className="mt-5 inline-flex rounded-xl bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-black/10 transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:shadow-white/5 dark:hover:bg-zinc-200"
          >
            Add your first visual note
          </Link>
        </div>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item, index) => (
            <article
              key={item.id}
              style={{ '--delay': `${Math.min(index * 55, 330)}ms` } as React.CSSProperties}
              className="animate-enter-up glass-surface glass-sheen group overflow-hidden rounded-2xl transition duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1"
            >
              {item.type === 'image' ? (
                <button
                  type="button"
                  onClick={() => setPreviewItem(item)}
                  className="block w-full aspect-[16/10] overflow-hidden bg-black/5 text-left outline-none transition focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-500 dark:bg-black/60"
                  aria-label={`Preview ${item.name || 'trade screenshot'}`}
                >
                  <img
                    src={item.url}
                    alt={item.name || 'Trade screenshot'}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                </button>
              ) : (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex aspect-[16/10] flex-col items-center justify-center gap-2 bg-black/[0.025] p-4 text-center dark:bg-white/[0.02]"
                >
                  <span className="glass-surface-subtle flex h-12 w-12 items-center justify-center rounded-2xl text-zinc-600 dark:text-zinc-300">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M10 13a5 5 0 007.54.54l1.92-1.92a5 5 0 00-7.07-7.07l-1.1 1.1m2.71 5.42a5 5 0 00-7.54-.54l-1.92 1.92a5 5 0 007.07 7.07l1.1-1.1" />
                    </svg>
                  </span>
                  <span className="max-w-full truncate text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                    {item.name || item.url}
                  </span>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400">Open reference link</span>
                </a>
              )}
              <div className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold text-zinc-950 dark:text-white">
                        {item.trade?.pair || 'Unlinked trade'}
                      </p>
                      <span className="glass-surface-subtle shrink-0 rounded px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        {item.type}
                      </span>
                    </div>
                    <p className="mt-1 text-[10px] text-zinc-500 dark:text-zinc-400">
                      Added {formatDate(item.created_at)}
                    </p>
                  </div>
                  {item.trade && (
                    <ResultBadge result={item.trade.result} />
                  )}
                </div>
                {item.trade && (
                  <div className="flex items-center justify-between gap-3 border-t border-black/[0.06] pt-2.5 text-[10px] dark:border-white/[0.07]">
                    <span className="truncate text-zinc-500 dark:text-zinc-400">
                      {item.trade.position === 'LONG' ? '↑ Long' : '↓ Short'} · {formatDate(item.trade.trade_date)}
                    </span>
                    <span className={`shrink-0 font-mono font-semibold ${item.trade.pnl >= 0 ? 'text-zinc-950 dark:text-white' : 'text-zinc-500 dark:text-zinc-400'}`}>
                      {item.trade.pnl >= 0 ? '+' : '-'}${Math.abs(Number(item.trade.pnl)).toFixed(2)}
                    </span>
                    <Link href={`/trades/${item.trade.id}`} className="font-semibold text-zinc-800 hover:underline dark:text-zinc-200 dark:hover:text-white">
                      View trade →
                    </Link>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {previewItem?.type === 'image' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Trade entry preview"
        >
          <button type="button" onClick={() => setPreviewItem(null)} className="absolute inset-0 cursor-default" aria-label="Close preview" />
          <div className="animate-enter-scale relative z-10 flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-zinc-950/90 text-white shadow-2xl backdrop-blur-2xl lg:flex-row">
            <div className="flex min-h-0 flex-1 items-center justify-center bg-black p-3 sm:p-6">
              <img
                src={previewItem.url}
                alt={previewItem.name || 'Trade screenshot preview'}
                decoding="async"
                className="max-h-[70vh] w-full object-contain lg:max-h-[82vh]"
              />
            </div>
            <div className="w-full shrink-0 border-t border-white/10 p-5 text-zinc-100 lg:w-72 lg:border-l lg:border-t-0">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-400">Entry preview</p>
                  <h2 className="mt-2 truncate text-lg font-semibold text-white">
                    {previewItem.trade?.pair || 'Trade screenshot'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                  aria-label="Close preview"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <dl className="mt-6 space-y-4 text-xs">
                <div className="flex justify-between gap-4"><dt className="text-zinc-400">Position</dt><dd className="font-medium">{previewItem.trade?.position || '-'}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-zinc-400">Outcome</dt><dd className="font-medium">{previewItem.trade?.result || '-'}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-zinc-400">PnL</dt><dd className="font-mono font-medium">{previewItem.trade ? `$${Number(previewItem.trade.pnl).toFixed(2)}` : '-'}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-zinc-400">Trade date</dt><dd className="text-right font-medium">{previewItem.trade ? formatDate(previewItem.trade.trade_date) : '-'}</dd></div>
              </dl>
              <a
                href={previewItem.url}
                target="_blank"
                rel="noreferrer"
                className="mt-8 inline-flex w-full items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-white/[0.12]"
              >
                Open full image
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
