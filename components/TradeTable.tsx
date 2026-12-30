'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ResultBadge } from '@/components/ResultBadge';
import { formatR, getTradeR, normalizeResult } from '@/lib/trade-metrics';
import { Trade, TradeResult } from '@/types/trade';

interface TradeTableProps {
  trades: Trade[];
  onDeleteTrade: (id: string) => Promise<void>;
  onOpenAddModal: () => void;
}

export function TradeTable({ trades, onDeleteTrade, onOpenAddModal }: TradeTableProps) {
  const [filterResult, setFilterResult] = useState<'ALL' | TradeResult>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const filteredTrades = trades.filter((t) => {
    const matchesFilter = filterResult === 'ALL' || normalizeResult(t.result) === filterResult;
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      t.pair.toLowerCase().includes(query) ||
      (t.notes ?? '').toLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  });

  const handleDelete = async (id: string, pair: string) => {
    if (!window.confirm(`Delete the ${pair} trade? This cannot be undone.`)) {
      return;
    }
    try {
      setActionError(null);
      setDeletingId(id);
      await onDeleteTrade(id);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Failed to delete this trade.');
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="animate-enter-up glass-surface overflow-hidden rounded-2xl">
      {/* Table Controls Header */}
      <div className="flex flex-col gap-4 border-b border-black/[0.08] p-4 dark:border-white/[0.08] sm:p-5">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">Journal entries</h2>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              {filteredTrades.length} of {trades.length} {trades.length === 1 ? 'trade' : 'trades'} shown
            </p>
          </div>

          {/* Filter Pills */}
          <div className="glass-surface-subtle flex w-full items-center gap-1 overflow-x-auto rounded-xl p-1 sm:w-auto">
            {(['ALL', 'WIN', 'LOSS', 'BE'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilterResult(item)}
                aria-pressed={filterResult === item}
                className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:flex-none ${
                  filterResult === item
                    ? 'bg-zinc-950 text-white shadow-sm dark:bg-white dark:text-zinc-950'
                    : 'text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                {item === 'ALL' ? 'All' : item === 'BE' ? 'Breakeven' : item}
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-80">
          <svg
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="search"
            placeholder="Search pair or notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search trades"
            className="glass-input w-full rounded-xl py-2 pl-9 pr-3 text-xs placeholder:text-zinc-400 dark:placeholder:text-zinc-500"
          />
        </div>

        {actionError && (
          <p role="alert" className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-600 dark:text-rose-400">
            {actionError}
          </p>
        )}
      </div>

      {/* Table Content */}
      {filteredTrades.length === 0 ? (
        <div className="py-16 px-4 text-center">
          <div className="glass-surface-subtle mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl text-zinc-500 dark:text-zinc-400">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h4 className="text-sm font-semibold text-zinc-950 dark:text-white">No trades found</h4>
          <p className="mx-auto mt-1 max-w-sm text-xs text-zinc-500 dark:text-zinc-400">
            {searchQuery || filterResult !== 'ALL'
              ? 'No trades match your filter or search.'
              : 'Build a measurable trading habit by logging your first trade.'}
          </p>
          {searchQuery || filterResult !== 'ALL' ? (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setFilterResult('ALL');
              }}
              className="glass-button mt-4 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              Clear filters
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAddModal}
              className="glass-sheen mt-4 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-black/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 active:scale-[0.98] dark:bg-white dark:text-zinc-950 dark:shadow-white/5 dark:hover:bg-zinc-200"
            >
              + Log Your First Trade
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-black/[0.08] bg-black/[0.025] font-semibold uppercase tracking-wider text-zinc-500 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-zinc-400">
                <th scope="col" className="px-4 py-3">Date</th>
                <th scope="col" className="px-4 py-3">Asset</th>
                <th scope="col" className="px-4 py-3">Position</th>
                <th scope="col" className="px-4 py-3 text-right">Risk</th>
                <th scope="col" className="px-4 py-3 text-right">Return</th>
                <th scope="col" className="px-4 py-3 text-center">Outcome</th>
                <th scope="col" className="px-4 py-3 text-right">Net P&amp;L</th>
                <th scope="col" className="px-4 py-3">Notes</th>
                <th scope="col" className="px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06] text-zinc-700 dark:divide-white/[0.06] dark:text-zinc-200">
              {filteredTrades.map((trade) => {
                const isPositive = trade.pnl >= 0;
                const resultR = getTradeR(trade);
                const risk = trade.risk_percentage ?? trade.size;
                return (
                  <tr key={trade.id} className="transition-colors hover:bg-black/[0.03] dark:hover:bg-white/[0.04]">
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                      {formatDate(trade.trade_date)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-bold text-zinc-950 dark:text-white">
                      <Link
                        href={`/trades/${trade.id}`}
                        className="underline-offset-4 transition hover:underline"
                        title={`View ${trade.pair} trade`}
                      >
                        {trade.pair}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                          trade.position === 'LONG'
                            ? 'border-black/15 bg-black/[0.05] text-zinc-950 dark:border-white/20 dark:bg-white/[0.1] dark:text-white'
                            : 'border-black/10 bg-transparent text-zinc-600 dark:border-white/10 dark:text-zinc-400'
                        }`}
                      >
                        {trade.position === 'LONG' ? '▲ LONG' : '▼ SHORT'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono text-zinc-600 dark:text-zinc-400">
                      {risk !== undefined && risk !== null ? `${risk}%` : '-'}
                    </td>
                    <td
                      className={`whitespace-nowrap px-4 py-3.5 text-right font-mono font-semibold ${
                        resultR > 0 ? 'text-zinc-950 dark:text-white' : 'text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      {formatR(resultR)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-center">
                      <ResultBadge result={trade.result} />
                    </td>
                    <td
                      className={`whitespace-nowrap px-4 py-3.5 text-right font-mono font-bold ${
                        trade.pnl > 0
                          ? 'text-zinc-950 dark:text-white'
                          : trade.pnl < 0
                            ? 'text-zinc-500 dark:text-zinc-400'
                            : 'text-zinc-600 dark:text-zinc-300'
                      }`}
                    >
                      {isPositive ? '+' : '-'}$
                      {Math.abs(trade.pnl).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="max-w-[200px] truncate px-4 py-3.5 text-zinc-600 dark:text-zinc-400" title={trade.notes || ''}>
                      {trade.notes || '-'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-center">
                      <Link
                        href={`/trades/${trade.id}`}
                        className="mr-1.5 inline-flex rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-black/[0.06] hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/[0.1] dark:hover:text-white"
                        title="View trade details"
                        aria-label={`View ${trade.pair} trade details`}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M2.5 12s3.5-5.5 9.5-5.5 9.5 5.5 9.5 5.5-3.5 5.5-9.5 5.5S2.5 12 2.5 12z" />
                          <circle cx="12" cy="12" r="2.5" strokeWidth={1.8} />
                        </svg>
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(trade.id, trade.pair)}
                        disabled={deletingId === trade.id}
                        className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-rose-500/10 hover:text-rose-600 disabled:opacity-50 dark:text-zinc-400 dark:hover:text-rose-400"
                        title="Delete trade"
                        aria-label={`Delete ${trade.pair} trade`}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.8}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
