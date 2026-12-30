'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { updateTradeForUser } from '../../actions';
import { ResultBadge } from '@/components/ResultBadge';
import { calculateR, formatR, resultFromProfit } from '@/lib/trade-metrics';
import { Trade, TradePosition } from '@/types/trade';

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
        result: resultFromProfit(numericProfit),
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
      <div className="trade-form-header mb-6 overflow-hidden rounded-2xl p-5 sm:p-6">
        <div className="relative z-10">
          <Link href={`/trades/${trade.id}`} className="mb-3 inline-flex items-center gap-2 text-xs font-medium text-zinc-500 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white">
            <span aria-hidden="true">←</span> Back to trade
          </Link>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-zinc-400 dark:text-zinc-500">
            Edit entry
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-[-0.035em] text-zinc-950 dark:text-white">
            Edit {trade.pair}
          </h1>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Update the record while keeping its attachments.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <section style={{ '--delay': '40ms' } as React.CSSProperties} className="animate-enter-up trade-form-section rounded-2xl p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Asset / pair
              <input value={pair} onChange={(event) => setPair(event.target.value)} required className="glass-input mt-2 w-full rounded-xl px-3.5 py-3 text-sm font-normal normal-case tracking-normal" />
            </label>
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Trade date
              <input type="datetime-local" value={tradeDate} onChange={(event) => setTradeDate(event.target.value)} required className="glass-input mt-2 w-full rounded-xl px-3.5 py-3 text-sm font-normal normal-case tracking-normal" />
            </label>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {(['LONG', 'SHORT'] as TradePosition[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setPosition(item)}
                className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                  position === item
                    ? 'border-zinc-950 bg-zinc-950 text-white shadow-md shadow-black/10 dark:border-white dark:bg-white dark:text-zinc-950 dark:shadow-white/5'
                    : 'glass-surface-subtle text-zinc-500 hover:border-black/20 dark:text-zinc-400 dark:hover:border-white/25'
                }`}
              >
                {item === 'LONG' ? '↑ Long / Buy' : '↓ Short / Sell'}
              </button>
            ))}
          </div>
        </section>

        <section style={{ '--delay': '100ms' } as React.CSSProperties} className="animate-enter-up trade-form-section rounded-2xl p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Risk %
              <input type="number" step="any" min="0" value={risk} onChange={(event) => setRisk(event.target.value)} required className="glass-input mt-2 w-full rounded-xl px-3.5 py-3 font-mono text-sm font-normal tracking-normal" />
            </label>
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              PnL
              <input type="number" step="any" value={pnl} onChange={(event) => setPnl(event.target.value)} required className="glass-input mt-2 w-full rounded-xl px-3.5 py-3 font-mono text-sm font-normal tracking-normal" />
            </label>
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Profit %
              <input type="number" step="any" value={profit} onChange={(event) => setProfit(event.target.value)} required className="glass-input mt-2 w-full rounded-xl px-3.5 py-3 font-mono text-sm font-normal tracking-normal" />
            </label>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-black/[0.07] pt-4 dark:border-white/[0.08]">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Preview
            </span>
            <ResultBadge result={resultFromProfit(Number(profit) || 0)} long />
            <span className="glass-surface-subtle rounded-md px-2 py-1 font-mono text-[10px] font-semibold text-zinc-700 dark:text-zinc-200">
              {formatR(calculateR(Number(profit) || 0, Number(risk) || 0))}
            </span>
          </div>
        </section>

        <section style={{ '--delay': '160ms' } as React.CSSProperties} className="animate-enter-up trade-form-section rounded-2xl p-5 sm:p-6">
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Setup notes / reflection
            <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={5} className="glass-input mt-2 w-full resize-none rounded-xl px-3.5 py-3 text-sm font-normal normal-case tracking-normal" />
          </label>
        </section>

        {error && (
          <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 backdrop-blur-xl dark:text-rose-400">
            {error}
          </div>
        )}
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Link href={`/trades/${trade.id}`} className="glass-button inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSaving}
            className="glass-sheen inline-flex items-center justify-center rounded-xl bg-zinc-950 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-black/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:shadow-white/5 dark:hover:bg-zinc-200"
          >
            {isSaving ? 'Saving changes...' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
