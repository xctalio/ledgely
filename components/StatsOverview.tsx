import React from 'react';
import { TradeStats } from '@/types/trade';

interface StatsOverviewProps {
  stats: TradeStats;
}

export function StatsOverview({ stats }: StatsOverviewProps) {
  const isPnlPositive = stats.totalPnl >= 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Net P&L */}
      <div style={{ '--delay': '0ms' } as React.CSSProperties} className="animate-enter-up glass-surface glass-sheen p-5 rounded-2xl transition-transform duration-300 hover:-translate-y-0.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Net P&amp;L
          </span>
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              isPnlPositive
                ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                : 'glass-surface-subtle text-zinc-600 dark:text-zinc-300'
            }`}
          >
            {isPnlPositive ? 'Profit' : 'Loss'}
          </span>
        </div>
        <div className="mt-3">
          <h3
            className={`font-mono text-2xl font-bold tracking-tight ${
              stats.totalPnl > 0
                ? 'text-zinc-950 dark:text-white'
                : stats.totalPnl < 0
                ? 'text-zinc-500 dark:text-zinc-400'
                : 'text-zinc-800 dark:text-zinc-200'
            }`}
          >
            {stats.totalPnl >= 0 ? '+' : '-'}$
            {Math.abs(stats.totalPnl).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h3>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Avg: ${stats.averagePnl.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / trade
          </p>
        </div>
      </div>

      {/* Win Rate */}
      <div style={{ '--delay': '70ms' } as React.CSSProperties} className="animate-enter-up glass-surface glass-sheen p-5 rounded-2xl transition-transform duration-300 hover:-translate-y-0.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Win Rate
          </span>
          <span className="glass-surface-subtle text-xs px-2 py-0.5 rounded-full font-medium text-zinc-700 dark:text-zinc-200">
            {stats.winCount}W - {stats.lossCount}L
          </span>
        </div>
        <div className="mt-3">
          <h3 className="font-mono text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
            {stats.winRate.toFixed(1)}%
          </h3>
          <div className="mt-2 w-full bg-black/[0.06] dark:bg-white/[0.08] rounded-full h-1.5 overflow-hidden">
            <div
              className="animate-bar-grow bg-zinc-950 dark:bg-white h-1.5 rounded-full"
              style={{ width: `${Math.min(Math.max(stats.winRate, 0), 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Total Trades */}
      <div style={{ '--delay': '140ms' } as React.CSSProperties} className="animate-enter-up glass-surface glass-sheen p-5 rounded-2xl transition-transform duration-300 hover:-translate-y-0.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Total Trades
          </span>
          <span className="glass-surface-subtle text-xs px-2 py-0.5 rounded-full font-medium text-zinc-700 dark:text-zinc-200">
            Logs
          </span>
        </div>
        <div className="mt-3">
          <h3 className="font-mono text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
            {stats.totalTrades}
          </h3>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {stats.beCount} Breakeven trades
          </p>
        </div>
      </div>

      {/* Profit Factor */}
      <div style={{ '--delay': '210ms' } as React.CSSProperties} className="animate-enter-up glass-surface glass-sheen p-5 rounded-2xl transition-transform duration-300 hover:-translate-y-0.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Profit Factor
          </span>
          <span className="glass-surface-subtle text-xs px-2 py-0.5 rounded-full font-medium text-zinc-700 dark:text-zinc-200">
            Risk:Reward
          </span>
        </div>
        <div className="mt-3">
          <h3 className="font-mono text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
            {stats.profitFactor === Infinity ? '∞' : stats.profitFactor.toFixed(2)}
          </h3>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {stats.profitFactor >= 1.5 ? 'Strong edge' : stats.profitFactor > 1 ? 'Profitable' : 'Needs tuning'}
          </p>
        </div>
      </div>
    </div>
  );
}
