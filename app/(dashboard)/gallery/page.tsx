'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { fetchTradeGallery, TradeGalleryItem } from '@/lib/trade-attachments';
import { TradeResult } from '@/types/trade';

type GalleryFilter = 'ALL' | 'IMAGE' | 'LINK';

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function resultClasses(result: TradeResult) {
  if (result === 'WIN') return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300';
  if (result === 'LOSS') return 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300';
  return 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300';
}

export default function GalleryPage() {
  const [items, setItems] = useState<TradeGalleryItem[]>([]);
  const [filter, setFilter] = useState<GalleryFilter>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<TradeGalleryItem | null>(null);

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
    () => filter === 'ALL' ? items : items.filter((item) => item.type === filter.toLowerCase()),
    [filter, items]
  );
  const imageCount = items.filter((item) => item.type === 'image').length;
  const linkCount = items.filter((item) => item.type === 'link').length;

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      <div className="flex flex-col gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/trades" className="mb-2 inline-flex items-center gap-2 text-[11px] font-medium text-zinc-500 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white">
            <span aria-hidden="true">←</span> Back to journal
          </Link>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">Trade journal</p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">Trade gallery</h1>
          <p className="mt-1 max-w-xl text-xs text-zinc-500 dark:text-zinc-400">Screenshots, references, and visual notes from your trading process.</p>
        </div>
        <Link href="/trades/new" className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-950 px-3 py-2 text-[11px] font-semibold text-white transition hover:bg-zinc-700 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200">
          <span className="text-base leading-none">+</span> Log new trade
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:max-w-lg">
        {[
          { label: 'Total items', value: items.length },
          { label: 'Screenshots', value: imageCount },
          { label: 'References', value: linkCount },
        ].map((stat) => (
          <div key={stat.label} className="rounded-lg border border-zinc-200 bg-white px-3 py-2.5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:shadow-none">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">{stat.label}</p>
            <p className="mt-1 font-mono text-lg font-semibold text-zinc-950 dark:text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-start justify-between gap-3 border-b border-zinc-200 pb-2 dark:border-zinc-800 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">Your collection</h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'} shown</p>
        </div>
        <div className="flex w-full rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900/60 sm:w-auto">
          {(['ALL', 'IMAGE', 'LINK'] as GalleryFilter[]).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setFilter(option)}
              className={`flex-1 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition sm:flex-none ${filter === option ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950' : 'text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'}`}
            >
              {option === 'ALL' ? 'All' : option === 'IMAGE' ? 'Images' : 'Links'}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-14 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">Loading gallery...</div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-300">{error}</div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-300">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 5a2 2 0 012-2h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm0 10l4-4 3 3 2-2 5 5M15 8h.01" />
            </svg>
          </div>
          <h2 className="mt-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Your gallery is waiting</h2>
          <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-zinc-500 dark:text-zinc-400">Add screenshots or reference links while logging a trade, and they will appear here.</p>
          <Link href="/trades/new" className="mt-5 inline-flex rounded-xl bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-zinc-700 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200">Add your first visual note</Link>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item) => (
            <article key={item.id} className="group overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900/60 dark:shadow-none">
              {item.type === 'image' ? (
                <button type="button" onClick={() => setPreviewItem(item)} className="block w-full aspect-[16/10] overflow-hidden bg-zinc-100 text-left outline-none transition focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-500 dark:bg-zinc-950" aria-label={`Preview ${item.name || 'trade screenshot'}`}>
                  <img src={item.url} alt={item.name || 'Trade screenshot'} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                </button>
              ) : (
                <a href={item.url} target="_blank" rel="noreferrer" className="flex aspect-[16/10] flex-col items-center justify-center gap-2 bg-zinc-50 p-4 text-center dark:bg-zinc-950/60">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-200 bg-white text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M10 13a5 5 0 007.54.54l1.92-1.92a5 5 0 00-7.07-7.07l-1.1 1.1m2.71 5.42a5 5 0 00-7.54-.54l-1.92 1.92a5 5 0 007.07 7.07l1.1-1.1" />
                    </svg>
                  </span>
                  <span className="max-w-full truncate text-sm font-semibold text-zinc-700 dark:text-zinc-200">{item.name || item.url}</span>
                  <span className="text-[11px] text-zinc-400">Open reference link</span>
                </a>
              )}
              <div className="space-y-2.5 p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold text-zinc-950 dark:text-zinc-100">{item.trade?.pair || 'Unlinked trade'}</p>
                      <span className="shrink-0 rounded border border-zinc-200 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wider text-zinc-400 dark:border-zinc-700">{item.type}</span>
                    </div>
                    <p className="mt-1 text-[10px] text-zinc-500 dark:text-zinc-400">Added {formatDate(item.created_at)}</p>
                  </div>
                  {item.trade && <span className={`shrink-0 rounded-md px-2 py-1 text-[10px] font-semibold ${resultClasses(item.trade.result)}`}>{item.trade.result}</span>}
                </div>
                {item.trade && (
                  <div className="flex items-center justify-between gap-3 border-t border-zinc-100 pt-2.5 text-[10px] dark:border-zinc-800">
                    <span className="truncate text-zinc-500 dark:text-zinc-400">{item.trade.position === 'LONG' ? '↑ Long' : '↓ Short'} · {formatDate(item.trade.trade_date)}</span>
                    <span className={`shrink-0 font-mono font-semibold ${item.trade.pnl >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>{item.trade.pnl >= 0 ? '+' : ''}${Number(item.trade.pnl).toFixed(2)}</span>
                    <Link href={`/trades/${item.trade.id}`} className="font-semibold text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white">View trade →</Link>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {previewItem?.type === 'image' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Trade entry preview">
          <button type="button" onClick={() => setPreviewItem(null)} className="absolute inset-0 cursor-default" aria-label="Close preview" />
          <div className="relative z-10 flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-zinc-700 bg-zinc-950 shadow-2xl lg:flex-row">
            <div className="flex min-h-0 flex-1 items-center justify-center bg-black p-3 sm:p-6">
              <img src={previewItem.url} alt={previewItem.name || 'Trade screenshot preview'} className="max-h-[70vh] w-full object-contain lg:max-h-[82vh]" />
            </div>
            <div className="w-full shrink-0 border-t border-zinc-800 p-5 text-zinc-100 lg:w-72 lg:border-l lg:border-t-0">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">Entry preview</p>
                  <h2 className="mt-2 truncate text-lg font-semibold">{previewItem.trade?.pair || 'Trade screenshot'}</h2>
                </div>
                <button type="button" onClick={() => setPreviewItem(null)} className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-white" aria-label="Close preview">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <dl className="mt-6 space-y-4 text-xs">
                <div className="flex justify-between gap-4"><dt className="text-zinc-500">Position</dt><dd className="font-medium">{previewItem.trade?.position || '-'}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-zinc-500">Outcome</dt><dd className="font-medium">{previewItem.trade?.result || '-'}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-zinc-500">PnL</dt><dd className="font-mono font-medium">{previewItem.trade ? `$${Number(previewItem.trade.pnl).toFixed(2)}` : '-'}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-zinc-500">Trade date</dt><dd className="text-right font-medium">{previewItem.trade ? formatDate(previewItem.trade.trade_date) : '-'}</dd></div>
              </dl>
              <a href={previewItem.url} target="_blank" rel="noreferrer" className="mt-8 inline-flex w-full items-center justify-center rounded-xl border border-zinc-700 px-3 py-2.5 text-xs font-semibold text-zinc-200 transition hover:bg-zinc-800">Open full image</a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
