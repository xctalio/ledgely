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
  }, []);

  const handleDelete = async (id: string) => {
    await deleteTrade(id);
    setTrades((currentTrades) => currentTrades.filter((trade) => trade.id !== id));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col gap-4 border-b border-black/[0.08] pb-6 dark:border-white/[0.08] sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
            Trade journal
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            All trades
          </h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            Review, search, and manage your trading history.
          </p>
        </div>
        <Link
          href="/trades/new"
          className="glass-sheen inline-flex items-center justify-center rounded-xl bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-black/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 active:scale-[0.98] dark:bg-white dark:text-zinc-950 dark:shadow-white/5 dark:hover:bg-zinc-200"
        >
          <span className="mr-2 text-base leading-none">+</span> Log new trade
        </Link>
      </div>

      {isLoading ? (
        <div className="glass-surface rounded-2xl p-12 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Loading trades...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-5 text-sm text-rose-600 backdrop-blur-xl dark:text-rose-400">
          {error}
        </div>
      ) : (
        <TradeTable trades={trades} onDeleteTrade={handleDelete} onOpenAddModal={() => router.push('/trades/new')} />
      )}
    </div>
  );
}
