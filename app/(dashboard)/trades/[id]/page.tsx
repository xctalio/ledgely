import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Trade, TradeResult } from '@/types/trade';

interface TradeAttachment {
  id: string;
  type: 'image' | 'link';
  url: string;
  name: string | null;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function resultClasses(result: TradeResult) {
  if (result === 'WIN') return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300';
  if (result === 'LOSS') return 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300';
  return 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300';
}

export default async function TradeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) notFound();

  const [{ data: tradeData, error: tradeError }, { data: attachmentData }] = await Promise.all([
    supabase.from('trades').select('*').eq('id', id).eq('user_id', user.id).single(),
    supabase.from('trade_attachments').select('id, type, url, name').eq('trade_id', id).eq('user_id', user.id).order('created_at', { ascending: true }),
  ]);

  if (tradeError || !tradeData) notFound();

  const trade = tradeData as Trade;
  const attachments = (attachmentData || []) as TradeAttachment[];
  const images = await Promise.all(
    attachments.map(async (attachment) => {
      if (attachment.type !== 'image') return attachment;
      const { data } = await supabase.storage.from('trade-attachments').createSignedUrl(attachment.url, 60 * 60);
      return data?.signedUrl ? { ...attachment, url: data.signedUrl } : attachment;
    })
  );
  const isPositive = trade.pnl >= 0;

  return (
    <div className="mx-auto max-w-4xl space-y-5 animate-in fade-in duration-300">
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-5 dark:border-zinc-800 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/trades" className="mb-3 inline-flex items-center gap-2 text-xs font-medium text-zinc-500 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white">
            <span aria-hidden="true">←</span> Back to all trades
          </Link>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">Trade history</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">{trade.pair}</h1>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{formatDate(trade.trade_date)}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/trades/${trade.id}/edit`} className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800">
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 20h9M16.5 3.5a2.12 2.12 0 013 3L8 18l-4 1 1-4L16.5 3.5z" /></svg>
            Edit trade
          </Link>
          <span className={`inline-flex w-fit rounded-lg px-3 py-2 text-xs font-semibold ${resultClasses(trade.result)}`}>{trade.result === 'BE' ? 'Breakeven' : trade.result === 'WIN' ? 'Winning trade' : 'Losing trade'}</span>
        </div>
      </div>

      <section className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:shadow-none">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Position</p>
          <p className={`mt-2 text-lg font-semibold ${trade.position === 'LONG' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>{trade.position === 'LONG' ? '↑ Long' : '↓ Short'}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:shadow-none">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Risk</p>
          <p className="mt-2 font-mono text-lg font-semibold text-zinc-950 dark:text-white">{trade.risk_percentage ?? trade.size}%</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:shadow-none">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Profit</p>
          <p className="mt-2 font-mono text-lg font-semibold text-zinc-950 dark:text-white">{trade.profit_percentage !== undefined ? `${trade.profit_percentage}%` : '-'}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:shadow-none">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Net P&amp;L</p>
          <p className={`mt-2 font-mono text-lg font-semibold ${isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>{isPositive ? '+' : ''}${trade.pnl.toFixed(2)}</p>
        </div>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:shadow-none sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">Trade notes</h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Your setup and reflection for this execution.</p>
          </div>
        </div>
        <p className="mt-5 whitespace-pre-wrap text-sm leading-6 text-zinc-700 dark:text-zinc-300">{trade.notes || 'No notes were added for this trade.'}</p>
      </section>

      {images.length > 0 && (
        <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:shadow-none sm:p-6">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">Attachments</h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Screenshots and references saved with this trade.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {images.map((attachment) => attachment.type === 'image' ? (
              <a key={attachment.id} href={attachment.url} target="_blank" rel="noreferrer" className="group overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700">
                <div className="aspect-[16/10] overflow-hidden bg-zinc-100 dark:bg-zinc-950"><img src={attachment.url} alt={attachment.name || 'Trade screenshot'} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]" /></div>
                <p className="truncate px-3 py-2 text-xs text-zinc-500 dark:text-zinc-400">{attachment.name || 'Trade screenshot'}</p>
              </a>
            ) : (
              <a key={attachment.id} href={attachment.url} target="_blank" rel="noreferrer" className="flex min-h-20 items-center gap-3 rounded-xl border border-zinc-200 px-4 py-3 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800">
                <span className="text-zinc-400">↗</span><span className="truncate">{attachment.name || attachment.url}</span>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
