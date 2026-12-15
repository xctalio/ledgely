'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { updateTradeForUser } from '../../actions';
import { Trade, TradePosition, TradeResult } from '@/types/trade';

function getResult(profit: number): TradeResult {
  if (profit > 0.0001) return 'WIN';
  if (profit < -0.0001) return 'LOSS';
  return 'BE';
}

function toLocalDate(value: string) {
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export function EditTradeForm({ trade }: { trade: Trade }) {
  const router = useRouter();
  const [pair, setPair] = useState(trade.pair);
  const [position, setPosition] = useState<TradePosition>(trade.position);
  const [tradeDate, setTradeDate] = useState(toLocalDate(trade.trade_date));
  const [risk, setRisk] = useState(String(trade.risk_percentage ?? trade.size ?? ''));
  const [pnl, setPnl] = useState(String(trade.pnl));
  const [profit, setProfit] = useState(String(trade.profit_percentage ?? ''));
  const [notes, setNotes] = useState(trade.notes || '');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const numericRisk = Number(risk);
    const numericPnl = Number(pnl);
    const numericProfit = Number(profit);

    if (!pair.trim() || !tradeDate || !Number.isFinite(numericRisk) || !Number.isFinite(numericPnl) || !Number.isFinite(numericProfit)) {
      setError('Please complete all trade fields with valid values.');
      return;
    }
    if (numericRisk < 0 || numericProfit < -100) {
      setError('Risk % cannot be negative and Profit % cannot be below -100%.');
      return;
    }

    try {
      setIsSaving(true);
      await updateTradeForUser({
        id: trade.id,
        pair: pair.trim().toUpperCase(),
        position,
        trade_date: new Date(tradeDate).toISOString(),
        risk_percentage: numericRisk,
        pnl: numericPnl,
        profit_percentage: numericProfit,
        result: getResult(numericProfit),
        notes: notes.trim() || null,
      });
      router.push(`/trades/${trade.id}`);
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Failed to update trade.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl animate-in fade-in duration-300">
      <div className="mb-6 border-b border-zinc-200 pb-5 dark:border-zinc-800">
        <Link href={`/trades/${trade.id}`} className="mb-3 inline-flex items-center gap-2 text-xs font-medium text-zinc-500 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"><span aria-hidden="true">←</span> Back to trade</Link>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">Trade history</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">Edit {trade.pair}</h1>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Update the record while keeping its attachments.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:shadow-none sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Asset / pair
              <input value={pair} onChange={(event) => setPair(event.target.value)} required className="mt-2 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-3 text-sm font-normal normal-case tracking-normal text-zinc-950 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950/60 dark:text-white" />
            </label>
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Trade date
              <input type="datetime-local" value={tradeDate} onChange={(event) => setTradeDate(event.target.value)} required className="mt-2 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-3 text-sm font-normal normal-case tracking-normal text-zinc-950 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950/60 dark:text-white" />
            </label>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {(['LONG', 'SHORT'] as TradePosition[]).map((item) => (
              <button key={item} type="button" onClick={() => setPosition(item)} className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${position === item ? item === 'LONG' ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300' : 'border-zinc-200 bg-zinc-50 text-zinc-500 hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950/40 dark:text-zinc-400'}`}>{item === 'LONG' ? '↑ Long / Buy' : '↓ Short / Sell'}</button>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:shadow-none sm:p-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Risk %
              <input type="number" step="any" min="0" value={risk} onChange={(event) => setRisk(event.target.value)} required className="mt-2 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-3 font-mono text-sm font-normal tracking-normal text-zinc-950 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950/60 dark:text-white" />
            </label>
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">PnL
              <input type="number" step="any" value={pnl} onChange={(event) => setPnl(event.target.value)} required className="mt-2 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-3 font-mono text-sm font-normal tracking-normal text-zinc-950 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950/60 dark:text-white" />
            </label>
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Profit %
              <input type="number" step="any" value={profit} onChange={(event) => setProfit(event.target.value)} required className="mt-2 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-3 font-mono text-sm font-normal tracking-normal text-zinc-950 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950/60 dark:text-white" />
            </label>
          </div>
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:shadow-none sm:p-6">
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Setup notes / reflection
            <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={5} className="mt-2 w-full resize-none rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-3 text-sm font-normal normal-case tracking-normal text-zinc-950 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950/60 dark:text-white" />
          </label>
        </section>

        {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-300">{error}</div>}
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Link href={`/trades/${trade.id}`} className="inline-flex items-center justify-center rounded-xl border border-zinc-200 px-5 py-3 text-sm font-semibold text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800">Cancel</Link>
          <button type="submit" disabled={isSaving} className="inline-flex items-center justify-center rounded-xl bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200">{isSaving ? 'Saving changes...' : 'Save changes'}</button>
        </div>
      </form>
    </div>
  );
}
