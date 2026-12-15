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
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 dark:border-zinc-800 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">Trade journal</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">All trades</h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">Review, search, and manage your trading history.</p>
        </div>
        <Link href="/trades/new" className="inline-flex items-center justify-center rounded-xl bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-zinc-700 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200">
          <span className="mr-2 text-base leading-none">+</span> Log new trade
        </Link>
      </div>

      {isLoading ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-12 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">Loading trades...</div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-300">{error}</div>
      ) : (
        <TradeTable trades={trades} onDeleteTrade={handleDelete} onOpenAddModal={() => router.push('/trades/new')} />
      )}
    </div>
  );
}
