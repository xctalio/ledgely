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
      <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 backdrop-blur-md shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Net P&amp;L</span>
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              isPnlPositive
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
            }`}
          >
            {isPnlPositive ? 'Profit' : 'Loss'}
          </span>
        </div>
        <div className="mt-3">
          <h3
            className={`text-2xl font-bold tracking-tight ${
              stats.totalPnl > 0
                ? 'text-emerald-400'
                : stats.totalPnl < 0
                ? 'text-rose-400'
                : 'text-zinc-100'
            }`}
          >
            {stats.totalPnl >= 0 ? '+' : ''}
            ${stats.totalPnl.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h3>
          <p className="mt-1 text-xs text-zinc-400">
            Avg: ${stats.averagePnl.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / trade
          </p>
        </div>
      </div>

      {/* Win Rate */}
      <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 backdrop-blur-md shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Win Rate</span>
          <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            {stats.winCount}W - {stats.lossCount}L
          </span>
        </div>
        <div className="mt-3">
          <h3 className="text-2xl font-bold tracking-tight text-zinc-100">
            {stats.winRate.toFixed(1)}%
          </h3>
          <div className="mt-2 w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(Math.max(stats.winRate, 0), 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Total Trades */}
      <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 backdrop-blur-md shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Total Trades</span>
          <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-zinc-800 text-zinc-300">
            Logs
          </span>
        </div>
        <div className="mt-3">
          <h3 className="text-2xl font-bold tracking-tight text-zinc-100">
            {stats.totalTrades}
          </h3>
          <p className="mt-1 text-xs text-zinc-400">
            {stats.beCount} Breakeven trades
          </p>
        </div>
      </div>

      {/* Profit Factor */}
      <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 backdrop-blur-md shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Profit Factor</span>
          <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
            Risk:Reward
          </span>
        </div>
        <div className="mt-3">
          <h3 className="text-2xl font-bold tracking-tight text-zinc-100">
            {stats.profitFactor === Infinity ? '∞' : stats.profitFactor.toFixed(2)}
          </h3>
          <p className="mt-1 text-xs text-zinc-400">
            {stats.profitFactor >= 1.5 ? 'Strong edge' : stats.profitFactor > 1 ? 'Profitable' : 'Needs tuning'}
          </p>
        </div>
      </div>
    </div>
  );
}
