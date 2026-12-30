import Link from 'next/link';
import { ResultBadge } from '@/components/ResultBadge';
import { calculateR, formatR, normalizeResult } from '@/lib/trade-metrics';
import { createClient } from '@/lib/supabase/server';

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 1. Fetch trades for the signed-in user
  const { data: trades } = await supabase
    .from('trades')
    .select('*')
    .eq('user_id', user!.id)
    .order('trade_date', { ascending: false });

  const allTrades = trades || [];
  const totalTrades = allTrades.length;

  // 2. Calculate trading performance statistics
  const normalizedResults = allTrades.map((trade) => normalizeResult(trade.result));
  const wins = normalizedResults.filter((result) => result === 'WIN').length;
  const losses = normalizedResults.filter((result) => result === 'LOSS').length;
  const breakevens = normalizedResults.filter((result) => result === 'BE').length;

  const totalR = allTrades.reduce(
    (sum, trade) => sum + calculateR(trade.profit_percentage, trade.risk_percentage),
    0
  );
  const decisiveTrades = wins + losses;
  const winRate = decisiveTrades > 0 ? (wins / decisiveTrades) * 100 : 0;
  const avgR = totalTrades > 0 ? totalR / totalTrades : 0;
  const isProfitable = totalR > 0;

  // Get the five most recent trades for the preview
  const recentTrades = allTrades.slice(0, 5);
  const performanceValues = allTrades
    .slice()
    .reverse()
    .reduce<number[]>((values, trade) => {
      const previous = values[values.length - 1] || 0;
      values.push(previous + calculateR(trade.profit_percentage, trade.risk_percentage));
      return values;
    }, []);
  const chartValues = performanceValues.length > 0 ? performanceValues : [0];
  const chartMin = Math.min(...chartValues, 0);
  const chartMax = Math.max(...chartValues, 0);
  const chartRange = chartMax - chartMin || 1;
  const chartCoords = chartValues.map((value, index) => {
    const x = chartValues.length === 1 ? 0 : (index / (chartValues.length - 1)) * 100;
    const y = 92 - ((value - chartMin) / chartRange) * 78;
    return { x, y };
  });
  const chartPoints = chartCoords.map(({ x, y }) => `${x},${y}`).join(' ');
  const chartAreaPoints =
    chartCoords.length > 1
      ? `${chartPoints} 100,100 0,100`
      : `0,${chartCoords[0]?.y ?? 92} 100,${chartCoords[0]?.y ?? 92} 100,100 0,100`;
  const zeroLine = 92 - ((0 - chartMin) / chartRange) * 78;

  const displayName =
    (user?.user_metadata?.display_name as string) ||
    (user?.user_metadata?.full_name as string) ||
    (user?.user_metadata?.name as string) ||
    '';
  const username = displayName.trim() || (user?.email ? user.email.split('@')[0] : 'Trader');

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      <div className="flex flex-col gap-4 pb-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-zinc-400 dark:text-zinc-500">
            Workspace
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.035em] text-zinc-950 dark:text-white">
            Good to see you, {username.split(' ')[0]}.
          </h1>
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            Your trading performance at a glance.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/trades/new"
            className="glass-sheen inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white shadow-[0_10px_24px_rgba(0,0,0,0.14)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 active:scale-[0.98] dark:bg-white dark:text-zinc-950 dark:shadow-[0_10px_24px_rgba(255,255,255,0.08)] dark:hover:bg-zinc-200"
          >
            <span className="text-base leading-none">+</span> Log trade
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[
          {
            label: 'Net return',
            value: formatR(totalR),
            detail: `${formatR(avgR)} average per trade`,
            accent: totalR > 0 ? 'up' : totalR < 0 ? 'down' : 'flat',
          },
          {
            label: 'Win rate',
            value: `${winRate.toFixed(1)}%`,
            detail: `${wins}W · ${losses}L · ${breakevens}BE`,
            accent: winRate >= 50 ? 'up' : winRate > 0 ? 'down' : 'flat',
          },
          {
            label: 'Total trades',
            value: String(totalTrades),
            detail: totalTrades === 1 ? '1 position logged' : 'positions logged',
            accent: 'flat',
          },
          {
            label: 'Win / loss',
            value: losses > 0 ? (wins / losses).toFixed(2) : wins > 0 ? '∞' : '—',
            detail: decisiveTrades > 0 ? `${decisiveTrades} decisive trades` : 'No decisive trades yet',
            accent: wins > losses ? 'up' : wins < losses ? 'down' : 'flat',
          },
        ].map((stat, index) => (
          <div
            key={stat.label}
            style={{ '--delay': `${index * 65}ms` } as React.CSSProperties}
            className="dashboard-card animate-enter-up glass-surface glass-sheen group min-h-32 p-4 transition-all duration-300 hover:-translate-y-1 sm:p-5"
          >
            <div className="relative z-10 flex items-start justify-between gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                {stat.label}
              </p>
              <span
                aria-hidden="true"
                className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
                  stat.accent === 'up'
                    ? 'bg-zinc-950 dark:bg-white'
                    : stat.accent === 'down'
                      ? 'bg-zinc-400 dark:bg-zinc-500'
                      : 'bg-zinc-300 dark:bg-zinc-600'
                }`}
              />
            </div>
            <p className="relative z-10 mt-3 break-words font-mono text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-[1.7rem]">
              {stat.value}
            </p>
            <p className="relative z-10 mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">{stat.detail}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.9fr)]">
        <section
          style={{ '--delay': '180ms' } as React.CSSProperties}
          className="animate-enter-up glass-surface rounded-2xl p-5"
        >
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
                Performance overview
              </h2>
              <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                Cumulative R from logged trades
              </p>
            </div>
            <div className="text-right">
              <span className="glass-surface-subtle rounded-lg px-2.5 py-1 font-mono text-[10px] font-semibold text-zinc-700 dark:text-zinc-200">
                {formatR(totalR)}
              </span>
              <p className="mt-1.5 text-[9px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                All time
              </p>
            </div>
          </div>
          <div className="relative mt-5 h-52 w-full">
            {totalTrades === 0 && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-xl bg-white/45 px-4 text-center backdrop-blur-[2px] dark:bg-zinc-950/35">
                <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">No performance data yet</p>
                <p className="mt-1 max-w-[16rem] text-[11px] leading-5 text-zinc-500 dark:text-zinc-400">
                  Log your first trade and your cumulative R curve will appear here.
                </p>
              </div>
            )}
            <svg
              className="h-full w-full overflow-visible text-zinc-950 dark:text-white"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              role="img"
              aria-label="Performance chart"
            >
              <defs>
                <linearGradient id="dashboard-chart-fill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="currentColor" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[22, 39.5, 57, 74.5].map((y) => (
                <line
                  key={y}
                  x1="0"
                  y1={y}
                  x2="100"
                  y2={y}
                  stroke="currentColor"
                  strokeOpacity="0.055"
                  strokeWidth="0.4"
                />
              ))}
              <line
                x1="0"
                y1={zeroLine}
                x2="100"
                y2={zeroLine}
                stroke="currentColor"
                strokeOpacity="0.22"
                strokeWidth="0.5"
                strokeDasharray="1.5 1.5"
              />
              <polygon points={chartAreaPoints} fill="url(#dashboard-chart-fill)" className="animate-area-fade" />
              <polyline
                points={chartPoints}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                vectorEffect="non-scaling-stroke"
                className="animate-draw-line"
              />
              {chartValues.length > 0 && (
                <g>
                  <circle
                    cx={chartValues.length === 1 ? 0 : 100}
                    cy={chartValues.length === 1 ? 92 : chartCoords.at(-1)?.y}
                    r="4"
                    className="animate-ping-slow fill-zinc-950/35 dark:fill-white/40"
                    vectorEffect="non-scaling-stroke"
                  />
                  <circle
                    cx={chartValues.length === 1 ? 0 : 100}
                    cy={chartValues.length === 1 ? 92 : chartCoords.at(-1)?.y}
                    r="2"
                    className="fill-zinc-950 stroke-white dark:fill-white dark:stroke-zinc-950"
                    strokeWidth="1.5"
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              )}
            </svg>
          </div>
          <div className="mt-2 flex justify-between font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
            <span>Start</span>
            <span>Current</span>
          </div>
        </section>

        <section
          style={{ '--delay': '230ms' } as React.CSSProperties}
          className="animate-enter-up glass-surface rounded-2xl p-5"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
                Trade distribution
              </h2>
              <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                Outcome across all logged trades
              </p>
            </div>
            <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
              {totalTrades} total
            </span>
          </div>
          <div className="mt-6 space-y-4">
            {[
              ['Wins', wins],
              ['Losses', losses],
              ['Breakeven', breakevens],
            ].map(([label, value], index) => {
              const numericValue = Number(value);
              const percentage = totalTrades ? (numericValue / totalTrades) * 100 : 0;

              return (
                <div key={label}>
                  <div className="mb-1.5 flex items-center justify-between text-[11px]">
                    <span className="text-zinc-700 dark:text-zinc-300">{label}</span>
                    <span className="flex items-center gap-2 font-mono text-zinc-500 dark:text-zinc-400">
                      <span>{numericValue}</span>
                      <span className="w-9 text-right text-[10px] text-zinc-400 dark:text-zinc-500">
                        {percentage.toFixed(0)}%
                      </span>
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
                    <div
                      className="animate-bar-grow h-full rounded-full bg-zinc-950 dark:bg-white"
                      style={
                        {
                          width: `${percentage}%`,
                          '--delay': `${240 + index * 90}ms`,
                        } as React.CSSProperties
                      }
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-7 border-t border-black/[0.08] pt-4 dark:border-white/[0.08]">
            <p className="text-[10px] uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Current read
            </p>
            <p className="mt-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
              {totalTrades === 0
                ? 'Log your first trade to build a performance read.'
                : isProfitable
                  ? 'Cumulative R is trending positive.'
                  : totalR === 0
                    ? 'Flat overall. Review your recent executions.'
                    : 'Negative cumulative R. Review risk and execution.'}
            </p>
          </div>
        </section>
      </div>

      <section
        style={{ '--delay': '280ms' } as React.CSSProperties}
        className="animate-enter-up glass-surface overflow-hidden rounded-2xl"
      >
        <div className="flex items-center justify-between border-b border-black/[0.08] px-5 py-4 dark:border-white/[0.08]">
          <div>
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">Recent activity</h2>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              Latest executions in your journal
            </p>
          </div>
          {totalTrades > 0 && (
            <Link
              href="/trades"
              className="text-[11px] font-medium text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
            >
              View all →
            </Link>
          )}
        </div>
        {recentTrades.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">No trades logged yet</p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Start by logging your first trade.
            </p>
            <Link
              href="/trades/new"
              className="glass-sheen mt-5 inline-flex h-9 items-center rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.98] dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              + Log your first trade
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="bg-black/[0.025] text-[10px] uppercase tracking-wider text-zinc-500 dark:bg-white/[0.03] dark:text-zinc-400">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Pair</th>
                  <th className="px-5 py-3">Position</th>
                  <th className="px-5 py-3 text-right">PnL</th>
                  <th className="px-5 py-3 text-center">Result</th>
                  <th className="px-5 py-3 text-right">Return</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.07]">
                {recentTrades.map((trade) => {
                  const numericR = calculateR(trade.profit_percentage, trade.risk_percentage);
                  const position = String(trade.position ?? '').trim().toUpperCase();
                  const pnlValue = trade.pnl === null || trade.pnl === undefined ? NaN : Number(trade.pnl);
                  const formattedPnl = Number.isFinite(pnlValue)
                    ? `${pnlValue > 0 ? '+' : pnlValue < 0 ? '-' : ''}$${Math.abs(pnlValue).toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}`
                    : '-';
                  return (
                    <tr
                      key={trade.id}
                      className="text-zinc-700 transition-colors hover:bg-black/[0.03] dark:text-zinc-300 dark:hover:bg-white/[0.04]"
                    >
                      <td className="whitespace-nowrap px-5 py-3.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                        {new Date(trade.trade_date || trade.created_at).toLocaleDateString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                        })}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-zinc-950 dark:text-white">
                        <Link href={`/trades/${trade.id}`} className="underline-offset-4 hover:underline">
                          {trade.pair || '-'}
                        </Link>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                          {position === 'SHORT' ? '↓ SHORT' : position === 'LONG' ? '↑ LONG' : '-'}
                        </span>
                      </td>
                      <td
                        className={`px-5 py-3.5 text-right font-mono ${
                          Number.isFinite(pnlValue) && pnlValue > 0
                            ? 'text-zinc-950 dark:text-white'
                            : 'text-zinc-500 dark:text-zinc-400'
                        }`}
                      >
                        {formattedPnl}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <ResultBadge result={trade.result} />
                      </td>
                      <td
                        className={`px-5 py-3.5 text-right font-mono font-semibold ${
                          numericR > 0
                            ? 'text-zinc-950 dark:text-white'
                            : 'text-zinc-500 dark:text-zinc-400'
                        }`}
                      >
                        {formatR(numericR)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
