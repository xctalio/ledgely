'use client';

import React, { useState } from 'react';
import Link from 'next/link';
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

  const filteredTrades = trades.filter((t) => {
    const matchesFilter = filterResult === 'ALL' || t.result === filterResult;
    const matchesSearch = t.pair.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this trade?')) {
      return;
    }
    try {
      setDeletingId(id);
      await onDeleteTrade(id);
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
    <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60">
      {/* Table Controls Header */}
      <div className="flex flex-col items-start justify-between gap-3 border-b border-zinc-200 p-4 dark:border-zinc-800 sm:flex-row sm:items-center sm:p-5">
        {/* Search */}
        <div className="relative w-full sm:w-64">
          <svg
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            placeholder="Search pair (e.g. BTC, XAU)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-xs text-zinc-900 placeholder-zinc-400 transition-colors focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-200 dark:placeholder-zinc-500 dark:focus:border-zinc-500"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {(['ALL', 'WIN', 'LOSS', 'BE'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilterResult(item)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                filterResult === item
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-950 dark:bg-zinc-800/60 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              {item === 'ALL' ? 'All' : item}
            </button>
          ))}
        </div>
      </div>

      {/* Table Content */}
      {filteredTrades.length === 0 ? (
        <div className="py-16 px-4 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 dark:bg-zinc-800/80 dark:text-zinc-400">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200">No trades found</h4>
          <p className="mx-auto mt-1 max-w-sm text-xs text-zinc-500 dark:text-zinc-400">
            {searchQuery || filterResult !== 'ALL'
              ? 'No trades match your filter or search.'
              : 'Build a measurable trading habit by logging your first trade.'}
          </p>
          {!searchQuery && filterResult === 'ALL' && (
            <button
              type="button"
              onClick={onOpenAddModal}
              className="mt-4 px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition-all shadow"
            >
              + Log Your First Trade
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800/80 dark:bg-zinc-950/40 dark:text-zinc-400">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Asset</th>
                <th className="py-3 px-4">Position</th>
                <th className="py-3 px-4">Risk %</th>
                <th className="py-3 px-4">Profit %</th>
                <th className="py-3 px-4">Outcome</th>
                <th className="py-3 px-4 text-right">Net P&amp;L</th>
                <th className="py-3 px-4">Notes</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-zinc-700 dark:divide-zinc-800/50 dark:text-zinc-200">
              {filteredTrades.map((trade) => {
                const isPositive = trade.pnl >= 0;
                return (
                  <tr key={trade.id} className="transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/30">
                    <td className="whitespace-nowrap px-4 py-3.5 text-zinc-500 dark:text-zinc-400">
                      {formatDate(trade.trade_date)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-bold text-zinc-950 dark:text-zinc-100">
                      <Link href={`/trades/${trade.id}`} className="transition-colors hover:text-emerald-600 dark:hover:text-emerald-400" title={`View ${trade.pair} trade`}>
                        {trade.pair}
                      </Link>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${
                          trade.position === 'LONG'
                            ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400'
                            : 'border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400'
                        }`}
                      >
                        {trade.position === 'LONG' ? '▲ LONG' : '▼ SHORT'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-zinc-600 dark:text-zinc-400">
                      {trade.risk_percentage ?? trade.size}%
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-zinc-600 dark:text-zinc-400">
                      {trade.profit_percentage !== undefined ? `${trade.profit_percentage}%` : '-'}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                          trade.result === 'WIN'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                            : trade.result === 'LOSS'
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400'
                            : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-700/40 dark:text-zinc-300'
                        }`}
                      >
                        {trade.result}
                      </span>
                    </td>
                    <td
                      className={`py-3.5 px-4 text-right font-mono font-bold whitespace-nowrap ${
                        trade.pnl > 0
                        ? 'text-emerald-700 dark:text-emerald-400'
                          : trade.pnl < 0
                        ? 'text-rose-700 dark:text-rose-400'
                          : 'text-zinc-600 dark:text-zinc-300'
                      }`}
                    >
                      {isPositive ? '+' : ''}
                      ${trade.pnl.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="max-w-[200px] truncate px-4 py-3.5 text-zinc-600 dark:text-zinc-400" title={trade.notes || ''}>
                      {trade.notes || '-'}
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <Link
                        href={`/trades/${trade.id}`}
                        className="mr-1.5 inline-flex rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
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
                        onClick={() => handleDelete(trade.id)}
                        disabled={deletingId === trade.id}
                        className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 dark:text-zinc-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                        title="Delete trade"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
