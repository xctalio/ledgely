'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { fetchTrades } from '@/lib/trades';
import { saveTradeAttachments } from '@/lib/trade-attachments';
import { calculateR, formatR, resultFromProfit } from '@/lib/trade-metrics';
import { createTradeForUser } from '../actions';
import { TradePosition } from '@/types/trade';

type AttachmentDraft =
  | { type: 'image'; file: File; preview: string }
  | { type: 'link'; url: string; name: string };

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export default function NewTradePage() {
  const router = useRouter();
  const [pair, setPair] = useState('');
  const [knownPairs, setKnownPairs] = useState<string[]>([]);
  const [isPairMenuOpen, setIsPairMenuOpen] = useState(false);
  const [position, setPosition] = useState<TradePosition>('LONG');
  const [tradeDate, setTradeDate] = useState('');
  const [riskPercent, setRiskPercent] = useState('');
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setTradeDate((current) => current || new Date().toISOString().slice(0, 16));
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const [pnl, setPnl] = useState('');
  const [profitPercent, setProfitPercent] = useState('');
  const [notes, setNotes] = useState('');
  const [attachments, setAttachments] = useState<AttachmentDraft[]>([]);
  const [linkInput, setLinkInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const previewUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = previewUrlsRef.current;

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const addImageFiles = (files: File[]) => {
    const imageFiles = files.filter((file) => file.type.startsWith('image/') && file.size <= MAX_IMAGE_BYTES);
    const rejectedCount = files.length - imageFiles.length;

    if (rejectedCount > 0) {
      setError('Some files were skipped. Use PNG, JPG, GIF, or WebP images up to 5 MB each.');
    }

    const drafts = imageFiles.map((file) => {
      const preview = URL.createObjectURL(file);
      previewUrlsRef.current.push(preview);
      return { type: 'image' as const, file, preview };
    });

    setAttachments((current) => [...current, ...drafts]);
  };

  const addLink = () => {
    const url = linkInput.trim();
    if (!url) return;
    try {
      const parsed = new URL(url);
      setAttachments((current) => [...current, { type: 'link', url: parsed.toString(), name: parsed.hostname }]);
      setLinkInput('');
    } catch {
      setError('Please enter a valid link.');
    }
  };

  useEffect(() => {
    let isMounted = true;

    fetchTrades()
      .then((trades) => {
        if (!isMounted) return;
        setKnownPairs(Array.from(new Set(trades.map((trade) => trade.pair).filter(Boolean))).sort());
      })
      .catch(() => {
        // The pair field still supports new values if the journal cannot be loaded.
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const displayedPnl = pnl;
  const displayedResult = resultFromProfit(Number(profitPercent) || 0);
  const displayedR = calculateR(Number(profitPercent) || 0, Number(riskPercent) || 0);
  const filteredPairs = knownPairs.filter((knownPair) => knownPair.toLowerCase().includes(pair.toLowerCase()));

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const risk = Number(riskPercent);
    const finalPnl = Number(pnl);
    const profit = Number(profitPercent);

    if (!pair.trim()) return setError('Asset pair / symbol is required.');
    if (!tradeDate || !Number.isFinite(risk) || !Number.isFinite(finalPnl) || !Number.isFinite(profit)) {
      return setError('Please enter valid Risk %, PnL, and Profit % values.');
    }
    if (risk < 0 || profit < -100) {
      return setError('Risk % cannot be negative and Profit % cannot be below -100%.');
    }

    try {
      setIsSaving(true);
      const createdTrade = await createTradeForUser({
        pair: pair.trim().toUpperCase(),
        position,
        trade_date: new Date(tradeDate).toISOString(),
        entry_price: 0,
        exit_price: 0,
        size: risk,
        pnl: finalPnl,
        risk_percentage: risk,
        profit_percentage: profit,
        result: resultFromProfit(profit),
        notes: notes.trim() || null,
      });
      await saveTradeAttachments(
        createdTrade.tradeId,
        createdTrade.userId,
        attachments.map((attachment) => attachment.type === 'image'
          ? { type: 'image' as const, file: attachment.file, name: attachment.file.name }
          : { type: 'link' as const, url: attachment.url, name: attachment.name })
      );
      router.push('/trades');
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Failed to save trade.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl animate-in fade-in duration-300">
      <div className="animate-enter-up trade-form-header mb-6 overflow-hidden rounded-[1.35rem]">
        <div className="relative z-10 flex flex-col gap-5 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-7">
          <div>
            <Link href="/trades" className="mb-5 inline-flex items-center gap-2 text-xs font-medium text-zinc-500 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white">
              <span aria-hidden="true">←</span> All trades
            </Link>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-zinc-400 dark:text-zinc-500">
              New trade
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-[-0.035em] text-zinc-950 dark:text-white sm:text-3xl">
              Log a trade
            </h1>
            <p className="mt-2 max-w-lg text-sm text-zinc-500 dark:text-zinc-400">
              Capture the setup, risk, and outcome while the details are fresh.
            </p>
          </div>
          <div className="trade-form-summary flex min-w-52 items-center gap-3 rounded-2xl px-4 py-3">
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-lg text-base font-semibold ${
                displayedResult === 'WIN'
                  ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                  : 'bg-black/[0.06] text-zinc-700 dark:bg-white/[0.08] dark:text-zinc-200'
              }`}
            >
              {displayedResult === 'WIN' ? '↗' : displayedResult === 'LOSS' ? '↘' : '—'}
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Net P&amp;L
              </p>
              <p
                className={`mt-0.5 font-mono text-lg font-semibold ${
                  Number(displayedPnl) > 0
                    ? 'text-zinc-950 dark:text-white'
                    : Number(displayedPnl) < 0
                    ? 'text-zinc-500 dark:text-zinc-400'
                    : 'text-zinc-700 dark:text-zinc-200'
                }`}
              >
                {displayedPnl
                  ? `${Number(displayedPnl) >= 0 ? '+' : '-'}$${Math.abs(Number(displayedPnl)).toFixed(2)}`
                  : '$0.00'}
              </p>
            </div>
            <span className="glass-surface-subtle ml-auto rounded-md px-2 py-1 text-[9px] font-bold tracking-wider text-zinc-700 dark:text-zinc-200">
              {formatR(displayedR)}
            </span>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        onPaste={(event) => {
          const files = Array.from(event.clipboardData.files);
          if (files.length > 0) addImageFiles(files);
        }}
        className="space-y-5"
      >
        <section style={{ '--delay': '70ms' } as React.CSSProperties} className="animate-enter-up trade-form-section rounded-2xl p-5 sm:p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="glass-surface-subtle flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-semibold text-zinc-950 dark:text-white">
              01
            </span>
            <div>
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">Trade details</h2>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Choose the market, trade direction, and execution date.
              </p>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="relative text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <label htmlFor="asset-pair">Asset / pair</label>
              <div className="relative mt-2">
                <input
                  id="asset-pair"
                  value={pair}
                  onChange={(event) => {
                    setPair(event.target.value.toUpperCase());
                    setIsPairMenuOpen(true);
                  }}
                  onFocus={() => setIsPairMenuOpen(true)}
                  onBlur={() => window.setTimeout(() => setIsPairMenuOpen(false), 150)}
                  placeholder="e.g. BTCUSDT"
                  autoComplete="off"
                  required
                  className="glass-input w-full rounded-xl px-3.5 py-3 pr-10 text-sm font-normal normal-case tracking-normal"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400">⌄</span>
              </div>
              {isPairMenuOpen && (
                <div className="glass-surface absolute left-0 right-0 top-full z-20 mt-2 max-h-56 overflow-y-auto rounded-xl p-1.5 normal-case tracking-normal">
                  {filteredPairs.length > 0 ? (
                    filteredPairs.map((knownPair) => (
                      <button
                        key={knownPair}
                        type="button"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => {
                          setPair(knownPair);
                          setIsPairMenuOpen(false);
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium text-zinc-700 transition hover:bg-black/[0.05] dark:text-zinc-200 dark:hover:bg-white/[0.08]"
                      >
                        <span>{knownPair}</span>
                        <span className="text-[10px] font-normal uppercase tracking-wider text-zinc-400">Used before</span>
                      </button>
                    ))
                  ) : (
                    <p className="px-3 py-2.5 text-xs font-normal text-zinc-500">
                      No matching pair. Press on with a new one.
                    </p>
                  )}
                  {pair.trim() && !knownPairs.some((knownPair) => knownPair.toLowerCase() === pair.trim().toLowerCase()) && (
                    <div className="mt-1 border-t border-black/[0.06] px-3 py-2 text-[10px] font-normal uppercase tracking-wider text-zinc-400 dark:border-white/[0.08]">
                      New pair: <span className="font-semibold text-zinc-900 dark:text-white">{pair.trim()}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Trade date
              <input
                type="datetime-local"
                value={tradeDate}
                onChange={(event) => setTradeDate(event.target.value)}
                required
                className="glass-input mt-2 w-full rounded-xl px-3.5 py-3 text-sm font-normal normal-case tracking-normal"
              />
            </label>
          </div>
          <div className="mt-5">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Position
            </span>
            <div className="mt-2 grid grid-cols-2 gap-3">
              {(['LONG', 'SHORT'] as TradePosition[]).map((item) => {
                const selected = position === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setPosition(item)}
                    aria-pressed={selected}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${
                      selected
                        ? 'border-zinc-950 bg-zinc-950 text-white shadow-md shadow-black/10 dark:border-white dark:bg-white dark:text-zinc-950 dark:shadow-white/5'
                        : 'glass-surface-subtle text-zinc-600 hover:border-black/20 dark:text-zinc-400 dark:hover:border-white/25'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg text-base ${
                        selected
                          ? 'bg-white/15 text-white dark:bg-black/10 dark:text-zinc-950'
                          : 'bg-black/[0.05] text-zinc-700 dark:bg-white/[0.08] dark:text-zinc-300'
                      }`}
                    >
                      {item === 'LONG' ? '↗' : '↘'}
                    </span>
                    <span>
                      <span className="block text-xs font-bold">{item === 'LONG' ? 'Long / Buy' : 'Short / Sell'}</span>
                      <span className="mt-0.5 block text-[10px] font-normal opacity-75">
                        {item === 'LONG' ? 'Profit when price rises' : 'Profit when price falls'}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section style={{ '--delay': '130ms' } as React.CSSProperties} className="animate-enter-up trade-form-section rounded-2xl p-5 sm:p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="glass-surface-subtle flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-semibold text-zinc-950 dark:text-white">
              02
            </span>
            <div>
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">Trade outcome</h2>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Add the risk and realized results for this trade.
              </p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Risk %
              <div className="relative mt-2">
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={riskPercent}
                  onChange={(event) => setRiskPercent(event.target.value)}
                  placeholder="e.g. 1.0"
                  required
                  className="glass-input w-full rounded-xl px-3.5 py-3 pr-9 font-mono text-sm font-normal tracking-normal"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400">%</span>
              </div>
            </label>
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              PnL
              <div className="relative mt-2">
                <input
                  type="number"
                  step="any"
                  value={pnl}
                  onChange={(event) => setPnl(event.target.value)}
                  placeholder="e.g. 125.00"
                  required
                  className="glass-input w-full rounded-xl px-3.5 py-3 pr-9 font-mono text-sm font-normal tracking-normal"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400">$</span>
              </div>
            </label>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_1.35fr]">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Profit %
              <div className="relative mt-2">
                <input
                  type="number"
                  step="any"
                  value={profitPercent}
                  onChange={(event) => setProfitPercent(event.target.value)}
                  placeholder="e.g. 4.5"
                  className="glass-input w-full rounded-xl px-3.5 py-3 pr-9 font-mono text-sm font-normal tracking-normal"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400">%</span>
              </div>
            </label>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Outcome
              </span>
              <div
                className={`mt-2 flex min-h-[46px] items-center rounded-xl px-4 text-sm font-semibold ${
                  displayedResult === 'WIN'
                    ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                    : 'glass-surface-subtle text-zinc-600 dark:text-zinc-300'
                }`}
              >
                {displayedResult === 'WIN' ? 'Winning trade' : displayedResult === 'LOSS' ? 'Losing trade' : 'Breakeven'}
              </div>
            </div>
          </div>
        </section>

        <section style={{ '--delay': '190ms' } as React.CSSProperties} className="animate-enter-up trade-form-section rounded-2xl p-5 sm:p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="glass-surface-subtle flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-semibold text-zinc-950 dark:text-white">
              03
            </span>
            <div>
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
                Review your execution
              </h2>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                A quick reflection can make the next trade better.
              </p>
            </div>
          </div>
          <label htmlFor="trade-notes" className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Setup notes / reflection
            <textarea
              id="trade-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={5}
              placeholder="What did you see? Did you follow your plan? How did you feel?"
              className="glass-input mt-2 w-full resize-y rounded-xl px-3.5 py-3 text-sm font-normal normal-case tracking-normal placeholder:text-zinc-400 dark:placeholder:text-zinc-500"
            />
          </label>
        </section>

        <section style={{ '--delay': '250ms' } as React.CSSProperties} className="animate-enter-up trade-form-section rounded-2xl p-5 sm:p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="glass-surface-subtle flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-semibold text-zinc-950 dark:text-white">
              04
            </span>
            <div>
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
                Add attachments <span className="font-normal text-zinc-400">(optional)</span>
              </h2>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Keep chart screenshots and useful references with this trade.
              </p>
            </div>
          </div>
          <label className="glass-surface-subtle group flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-black/15 px-4 py-6 text-center transition hover:border-black/40 hover:bg-white/80 dark:border-white/15 dark:hover:border-white/40 dark:hover:bg-white/[0.06]">
            <span className="glass-surface mb-3 flex h-10 w-10 items-center justify-center rounded-xl text-zinc-600 transition group-hover:text-zinc-950 dark:text-zinc-400 dark:group-hover:text-white">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M12 16V4m0 0L7 9m5-5 5 5M5 14v4a2 2 0 002 2h10a2 2 0 002-2v-4" />
              </svg>
            </span>
            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Choose screenshots</span>
            <span className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              or paste an image directly · PNG, JPG, GIF · up to 5 MB each
            </span>
            <input type="file" accept="image/*" multiple onChange={(event) => addImageFiles(Array.from(event.target.files ?? []))} className="hidden" />
          </label>
          <div className="mt-4 flex gap-2">
            <input
              value={linkInput}
              onChange={(event) => setLinkInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  addLink();
                }
              }}
              placeholder="Paste a reference link..."
              className="glass-input min-w-0 flex-1 rounded-xl px-3.5 py-2.5 text-sm"
            />
            <button type="button" onClick={addLink} className="glass-button rounded-xl px-4 py-2.5 text-xs font-semibold">
              Add link
            </button>
          </div>
          {attachments.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {attachments.map((attachment, index) => (
                <div key={`${attachment.type}-${index}`} className="glass-surface-subtle group relative aspect-square overflow-hidden rounded-xl">
                  {attachment.type === 'image' ? (
                    <Image src={attachment.preview} alt={attachment.file.name} fill unoptimized sizes="(max-width: 640px) 50vw, 25vw" className="object-cover" />
                  ) : (
                    <div className="flex aspect-square items-center justify-center p-3 text-center text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      {attachment.name}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const removed = attachments[index];
                      if (removed.type === 'image') {
                        URL.revokeObjectURL(removed.preview);
                        previewUrlsRef.current = previewUrlsRef.current.filter((url) => url !== removed.preview);
                      }
                      setAttachments((current) => current.filter((_, itemIndex) => itemIndex !== index));
                    }}
                    className="absolute right-2 top-2 rounded-full bg-zinc-950/85 px-2.5 py-1 text-[10px] font-semibold text-white transition hover:bg-zinc-800 dark:bg-white/90 dark:text-zinc-950 dark:hover:bg-zinc-200"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {error && (
          <div role="alert" className="flex items-start gap-3 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 backdrop-blur-xl dark:text-rose-400">
            <span aria-hidden="true">!</span>
            <p>{error}</p>
          </div>
        )}
        <div className="flex flex-col-reverse justify-between gap-3 border-t border-black/[0.08] pt-5 dark:border-white/[0.08] sm:flex-row sm:items-center">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Your trade is saved privately to your journal.</p>
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <Link href="/trades" className="glass-button inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSaving}
              className="glass-sheen inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-black/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:shadow-white/5 dark:hover:bg-zinc-200"
            >
              {!isSaving && <span aria-hidden="true">✓</span>}
              {isSaving ? 'Saving trade...' : 'Save trade'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
