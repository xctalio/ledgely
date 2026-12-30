'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { TradeTable } from '@/components/TradeTable';
import { deleteTrade, fetchTrades } from '@/lib/trades';
import { Trade } from '@/types/trade';

export default function TradesPage() {
  const router = useRouter();
  const [trades, setTrades] = useState<Trade[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    fetchTrades()
      .then((loadedTrades) => {
        if (isMounted) setTrades(loadedTrades);
      })
      .catch((loadError: unknown) => {
        if (isMounted) setError(loadError instanceof Error ? loadError.message : 'Failed to load trades.');
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  const handleDelete = async (id: string) => {
    await deleteTrade(id);
    setTrades((currentTrades) => currentTrades.filter((trade) => trade.id !== id));
  };

  return (
    <div className="animate-in space-y-5 fade-in duration-300">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-zinc-400 dark:text-zinc-500">
            Journal
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.035em] text-zinc-950 dark:text-white">
            All trades
          </h1>
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            Review, search, and manage your trading history.
          </p>
        </div>
        <Link
          href="/trades/new"
          className="glass-sheen inline-flex h-10 items-center justify-center rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white shadow-[0_10px_24px_rgba(0,0,0,0.14)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 active:scale-[0.98] dark:bg-white dark:text-zinc-950 dark:shadow-[0_10px_24px_rgba(255,255,255,0.08)] dark:hover:bg-zinc-200"
        >
          <span className="mr-2 text-base leading-none">+</span> Log trade
        </Link>
      </div>

      {isLoading ? (
        <div className="glass-surface overflow-hidden rounded-2xl" aria-busy="true" aria-label="Loading trades">
          <div className="border-b border-black/[0.08] p-5 dark:border-white/[0.08]">
            <div className="h-4 w-36 animate-pulse rounded bg-black/[0.08] dark:bg-white/[0.1]" />
          </div>
          <div className="space-y-3 p-5">
            {[0, 1, 2, 3, 4].map((item) => (
              <div key={item} className="flex items-center gap-4">
                <div className="h-3 w-20 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.08]" />
                <div className="h-3 w-16 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.08]" />
                <div className="h-3 flex-1 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.08]" />
                <div className="h-3 w-24 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.08]" />
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-5 text-sm text-rose-600 backdrop-blur-xl dark:text-rose-400">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => {
              setIsLoading(true);
              setError(null);
              setReloadKey((key) => key + 1);
            }}
            className="mt-3 rounded-lg border border-rose-500/30 px-3 py-1.5 text-xs font-semibold transition hover:bg-rose-500/10"
          >
            Try again
          </button>
        </div>
      ) : (
        <TradeTable trades={trades} onDeleteTrade={handleDelete} onOpenAddModal={() => router.push('/trades/new')} />
      )}
    </div>
  );
}
