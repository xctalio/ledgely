import Link from 'next/link';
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
  const wins = allTrades.filter((t) => t.result?.toLowerCase() === 'win').length;
  const losses = allTrades.filter((t) => t.result?.toLowerCase() === 'loss').length;
  const breakevens = allTrades.filter(
    (t) => t.result?.toLowerCase() === 'breakeven' || t.result?.toLowerCase() === 'be'
  ).length;

  const totalR = allTrades.reduce((sum, t) => sum + (Number(t.result_r) || 0), 0);
  const decisiveTrades = wins + losses;
  const winRate = decisiveTrades > 0 ? (wins / decisiveTrades) * 100 : 0;
  const avgR = totalTrades > 0 ? totalR / totalTrades : 0;
  const isProfitable = totalR >= 0;

  // Get the five most recent trades for the preview
  const recentTrades = allTrades.slice(0, 5);
  const performanceValues = allTrades
    .slice()
    .reverse()
    .reduce<number[]>((values, trade) => {
      const previous = values[values.length - 1] || 0;
      values.push(previous + (Number(trade.result_r) || 0));
      return values;
    }, []);
  const chartValues = performanceValues.length > 0 ? performanceValues : [0];
  const chartMin = Math.min(...chartValues, 0);
  const chartMax = Math.max(...chartValues, 0);
  const chartRange = chartMax - chartMin || 1;
  const chartPoints = chartValues
    .map((value, index) => {
      const x = chartValues.length === 1 ? 0 : (index / (chartValues.length - 1)) * 100;
      const y = 92 - ((value - chartMin) / chartRange) * 78;
      return `${x},${y}`;
    })
    .join(' ');
  const zeroLine = 92 - ((0 - chartMin) / chartRange) * 78;

  const username = user?.email ? user.email.split('@')[0] : 'Trader';

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-5 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">Trading workspace</p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">Dashboard</h1>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Performance overview for {username}.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/trades/new" className="inline-flex h-8 items-center gap-2 rounded-lg bg-zinc-950 px-3 text-[11px] font-semibold text-white transition hover:bg-zinc-700 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200">
            <span className="text-sm leading-none">+</span> New trade
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Net return', value: `${totalR > 0 ? '+' : ''}${totalR.toFixed(2)}R`, detail: `${avgR > 0 ? '+' : ''}${avgR.toFixed(2)}R average` },
          { label: 'Win rate', value: `${winRate.toFixed(1)}%`, detail: `${wins} wins / ${losses} losses` },
          { label: 'Total trades', value: String(totalTrades), detail: `${breakevens} breakeven` },
          { label: 'Win / loss', value: losses > 0 ? (wins / losses).toFixed(2) : wins > 0 ? '∞' : '0.00', detail: winRate >= 50 ? 'Above balance' : 'Needs review' },
        ].map((stat) => (
          <div key={stat.label} className="min-h-28 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:shadow-none">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">{stat.label}</p>
            <p className="mt-3 font-mono text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-100">{stat.value}</p>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">{stat.detail}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.9fr)]">
        <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:shadow-none">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">Performance overview</h2>
              <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">Cumulative R from logged trades</p>
            </div>
            <span className="rounded-md border border-zinc-200 px-2 py-1 font-mono text-[10px] text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">ALL TIME</span>
          </div>
          <div className="mt-5 h-52 w-full">
            <svg className="h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Performance chart">
              <line x1="0" y1="22" x2="100" y2="22" className="stroke-zinc-100 dark:stroke-zinc-800" strokeWidth="0.35" />
              <line x1="0" y1="57" x2="100" y2="57" className="stroke-zinc-100 dark:stroke-zinc-800" strokeWidth="0.35" />
              <line x1="0" y1={zeroLine} x2="100" y2={zeroLine} className="stroke-zinc-300 dark:stroke-zinc-600" strokeWidth="0.5" strokeDasharray="1.5 1.5" />
              <polyline points={chartPoints} fill="none" className="stroke-zinc-950 dark:stroke-white" strokeWidth="1.1" vectorEffect="non-scaling-stroke" />
              {chartValues.length > 0 && <circle cx={chartValues.length === 1 ? 0 : 100} cy={chartValues.length === 1 ? 92 : chartPoints.split(' ').at(-1)?.split(',')[1]} r="1.8" className="fill-zinc-950 dark:fill-white" vectorEffect="non-scaling-stroke" />}
            </svg>
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-zinc-400"><span>Start</span><span>Current</span></div>
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:shadow-none">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">Trade distribution</h2>
              <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">Outcome across all logged trades</p>
            </div>
            <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">{totalTrades} total</span>
          </div>
          <div className="mt-6 space-y-4">
            {[['Wins', wins], ['Losses', losses], ['Breakeven', breakevens]].map(([label, value]) => (
              <div key={label}>
                <div className="mb-1.5 flex justify-between text-[11px]"><span className="text-zinc-600 dark:text-zinc-300">{label}</span><span className="font-mono text-zinc-500 dark:text-zinc-400">{value}</span></div>
                <div className="h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"><div className="h-full rounded-full bg-zinc-900 dark:bg-zinc-200" style={{ width: `${totalTrades ? (Number(value) / totalTrades) * 100 : 0}%` }} /></div>
              </div>
            ))}
          </div>
          <div className="mt-7 border-t border-zinc-200 pt-4 dark:border-zinc-800"><p className="text-[10px] uppercase tracking-wider text-zinc-400">Current read</p><p className="mt-1 text-sm font-medium text-zinc-800 dark:text-zinc-200">{isProfitable ? 'Account is trending positive.' : 'Review recent executions.'}</p></div>
        </section>
      </div>

      <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:shadow-none">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <div><h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">Recent activity</h2><p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">Latest executions in your journal</p></div>
          {totalTrades > 0 && <Link href="/trades" className="text-[11px] font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white">View all →</Link>}
        </div>
        {recentTrades.length === 0 ? (
          <div className="px-5 py-12 text-center"><p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">No trades logged yet</p><p className="mt-1 text-xs text-zinc-500">Start by logging your first trade.</p></div>
        ) : (
          <div className="overflow-x-auto"><table className="w-full text-left text-xs"><thead className="bg-zinc-50 text-[10px] uppercase tracking-wider text-zinc-500 dark:bg-zinc-950/40 dark:text-zinc-400"><tr><th className="px-5 py-3">Date</th><th className="px-5 py-3">Pair</th><th className="px-5 py-3">Position</th><th className="px-5 py-3 text-right">Entry</th><th className="px-5 py-3 text-center">Result</th><th className="px-5 py-3 text-right">Return</th></tr></thead><tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/70">{recentTrades.map((trade) => { const result = trade.result?.toUpperCase() || 'BE'; const numericR = Number(trade.result_r) || 0; return <tr key={trade.id} className="text-zinc-700 transition-colors hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800/30"><td className="whitespace-nowrap px-5 py-3.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">{new Date(trade.trade_date || trade.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })}</td><td className="px-5 py-3.5 font-semibold text-zinc-950 dark:text-zinc-100"><Link href={`/trades/${trade.id}`} className="hover:text-emerald-600 dark:hover:text-emerald-400">{trade.symbol || trade.pair || '-'}</Link></td><td className="px-5 py-3.5 text-[11px]">{trade.direction?.toUpperCase() || 'LONG'}</td><td className="px-5 py-3.5 text-right font-mono">{Number(trade.entry_price).toLocaleString()}</td><td className="px-5 py-3.5 text-center"><span className="rounded border border-zinc-300 px-2 py-1 text-[10px] font-semibold text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">{result}</span></td><td className="px-5 py-3.5 text-right font-mono font-semibold text-zinc-950 dark:text-zinc-100">{numericR > 0 ? '+' : ''}{numericR}R</td></tr>; })}</tbody></table></div>
        )}
      </section>
    </div>
  );
}
