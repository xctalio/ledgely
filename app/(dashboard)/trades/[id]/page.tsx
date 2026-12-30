import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ResultBadge } from '@/components/ResultBadge';
import { formatR, getTradeR, normalizeResult } from '@/lib/trade-metrics';
import { createClient } from '@/lib/supabase/server';
import { Trade } from '@/types/trade';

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

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-black/[0.06] py-2.5 last:border-0 last:pb-0 dark:border-white/[0.07]">
      <dt className="text-[11px] text-zinc-500 dark:text-zinc-400">{label}</dt>
      <dd className="text-right text-xs font-semibold text-zinc-900 dark:text-zinc-100">{value}</dd>
    </div>
  );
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
    supabase
      .from('trade_attachments')
      .select('id, type, url, name')
      .eq('trade_id', id)
      .eq('user_id', user.id)
      .order('created_at', { ascending: true }),
  ]);

  if (tradeError || !tradeData) notFound();

  const trade = tradeData as Trade;
  const attachments = (attachmentData || []) as TradeAttachment[];
  const images = await Promise.all(
    attachments.map(async (attachment) => {
      if (attachment.type !== 'image') return attachment;
      const { data } = await supabase.storage
        .from('trade-attachments')
        .createSignedUrl(attachment.url, 60 * 60);
      return data?.signedUrl ? { ...attachment, url: data.signedUrl } : attachment;
    })
  );

  const normalizedResult = normalizeResult(trade.result);
  const resultR = getTradeR(trade);
  const risk = trade.risk_percentage ?? trade.size;
  const entryPrice = Number(trade.entry_price);
  const exitPrice = Number(trade.exit_price);
  const profitPercentage = Number(trade.profit_percentage);
  const hasProfit = trade.profit_percentage !== undefined && trade.profit_percentage !== null;
  const isPositive = trade.pnl >= 0;

  return (
    <div className="mx-auto max-w-5xl animate-in space-y-5 fade-in duration-300">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/trades"
            className="mb-3 inline-flex items-center gap-2 text-xs font-medium text-zinc-500 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
          >
            <span aria-hidden="true">←</span> All trades
          </Link>
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-zinc-400 dark:text-zinc-500">
            Trade detail
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-[-0.035em] text-zinc-950 dark:text-white">
              {trade.pair}
            </h1>
            <ResultBadge result={normalizedResult} size="md" long />
          </div>
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{formatDate(trade.trade_date)}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/trades/${trade.id}/edit`}
            className="glass-button inline-flex h-10 items-center gap-2 rounded-xl px-3.5 text-xs font-semibold"
          >
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 20h9M16.5 3.5a2.12 2.12 0 013 3L8 18l-4 1 1-4L16.5 3.5z" />
            </svg>
            Edit trade
          </Link>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5 lg:order-1">
          <section
            style={{ '--delay': '80ms' } as React.CSSProperties}
            className="animate-enter-up glass-surface rounded-2xl p-5 sm:p-6"
          >
            <div>
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">Trade notes</h2>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Your setup and reflection for this execution.
              </p>
            </div>
            <p className="mt-5 whitespace-pre-wrap text-sm leading-6 text-zinc-700 dark:text-zinc-300">
              {trade.notes || 'No notes were added for this trade.'}
            </p>
          </section>

          <section
            style={{ '--delay': '150ms' } as React.CSSProperties}
            className="animate-enter-up glass-surface rounded-2xl p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">Attachments</h2>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Screenshots and references saved with this trade.
                </p>
              </div>
              <span className="glass-surface-subtle rounded-md px-2 py-1 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                {images.length} {images.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            {images.length === 0 ? (
              <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-black/10 px-4 py-10 text-center dark:border-white/10">
                <span className="glass-surface-subtle flex h-10 w-10 items-center justify-center rounded-xl text-zinc-400 dark:text-zinc-500">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M4 5a2 2 0 012-2h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm0 10l4-4 3 3 2-2 5 5M15 8h.01" />
                  </svg>
                </span>
                <p className="mt-3 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  No attachments for this trade
                </p>
                <p className="mt-1 max-w-xs text-[11px] leading-5 text-zinc-500 dark:text-zinc-400">
                  Screenshots and reference links can be added when you log a new trade.
                </p>
              </div>
            ) : (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {images.map((attachment) =>
                  attachment.type === 'image' ? (
                    <a
                      key={attachment.id}
                      href={attachment.url}
                      target="_blank"
                      rel="noreferrer"
                      className="glass-surface-subtle group overflow-hidden rounded-xl transition hover:-translate-y-0.5"
                    >
                      <div className="aspect-[16/10] overflow-hidden bg-black/5 dark:bg-black/60">
                        <img
                          src={attachment.url}
                          alt={attachment.name || 'Trade screenshot'}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                        />
                      </div>
                      <p className="truncate px-3 py-2 text-xs text-zinc-500 dark:text-zinc-400">
                        {attachment.name || 'Trade screenshot'}
                      </p>
                    </a>
                  ) : (
                    <a
                      key={attachment.id}
                      href={attachment.url}
                      target="_blank"
                      rel="noreferrer"
                      className="glass-surface-subtle flex min-h-20 items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-zinc-700 transition hover:bg-white/80 dark:text-zinc-200 dark:hover:bg-white/[0.07]"
                    >
                      <span className="text-zinc-400" aria-hidden="true">↗</span>
                      <span className="truncate">{attachment.name || attachment.url}</span>
                    </a>
                  )
                )}
              </div>
            )}
          </section>
        </div>

        <aside className="lg:order-2">
          <div className="space-y-3 lg:sticky lg:top-6">
            <section
              style={{ '--delay': '40ms' } as React.CSSProperties}
              className="animate-enter-up glass-surface rounded-2xl p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">Trade breakdown</h2>
                <span
                  className={`rounded-md px-2 py-1 font-mono text-[10px] font-semibold ${
                    resultR > 0
                      ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                      : 'glass-surface-subtle text-zinc-600 dark:text-zinc-300'
                  }`}
                >
                  {formatR(resultR)}
                </span>
              </div>

              <dl className="mt-4">
                <DetailRow
                  label="Direction"
                  value={
                    <span className={normalizedResult === 'WIN' ? '' : 'text-zinc-700 dark:text-zinc-300'}>
                      {trade.position === 'SHORT' ? '↓ Short' : '↑ Long'}
                    </span>
                  }
                />
                <DetailRow label="Risk" value={risk !== undefined && risk !== null ? `${risk}%` : '—'} />
                <DetailRow
                  label="Profit"
                  value={hasProfit && Number.isFinite(profitPercentage) ? `${profitPercentage}%` : '—'}
                />
                <DetailRow
                  label="Net P&L"
                  value={
                    <span className={isPositive ? 'text-zinc-950 dark:text-white' : 'text-zinc-500 dark:text-zinc-400'}>
                      {isPositive ? '+' : '-'}${Math.abs(Number(trade.pnl)).toFixed(2)}
                    </span>
                  }
                />
                <DetailRow
                  label="Entry price"
                  value={Number.isFinite(entryPrice) && entryPrice > 0 ? entryPrice.toLocaleString() : '—'}
                />
                <DetailRow
                  label="Exit price"
                  value={Number.isFinite(exitPrice) && exitPrice > 0 ? exitPrice.toLocaleString() : '—'}
                />
              </dl>
            </section>

            <section
              style={{ '--delay': '110ms' } as React.CSSProperties}
              className="animate-enter-up glass-surface-subtle rounded-2xl p-4"
            >
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                Journal meta
              </p>
              <p className="mt-2 text-[11px] leading-5 text-zinc-500 dark:text-zinc-400">
                Logged on {formatDate(trade.created_at || trade.trade_date)}
              </p>
              <Link
                href="/trades/new"
                className="mt-3 inline-flex text-[11px] font-semibold text-zinc-700 underline-offset-4 transition hover:underline dark:text-zinc-300"
              >
                Log another trade →
              </Link>
            </section>
          </div>
        </aside>
      </div>
    </div>
  );
}
