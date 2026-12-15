'use client';

import React, { useEffect, useState } from 'react';
import { NewTradeInput, TradePosition, TradeResult } from '@/types/trade';

interface TradeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (trade: NewTradeInput) => Promise<void>;
}

export function TradeFormModal({ isOpen, onClose, onSubmit }: TradeFormModalProps) {
  const [pair, setPair] = useState('');
  const [position, setPosition] = useState<TradePosition>('LONG');
  const [tradeDate, setTradeDate] = useState('');
  const [entryPrice, setEntryPrice] = useState<string>('');

  useEffect(() => {
    if (isOpen && !tradeDate) {
      setTradeDate(new Date().toISOString().slice(0, 16));
    }
  }, [isOpen, tradeDate]);
  const [exitPrice, setExitPrice] = useState<string>('');
  const [size, setSize] = useState<string>('1');
  const [pnl, setPnl] = useState<string>('');
  const [result, setResult] = useState<TradeResult>('WIN');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const recalculatePnl = (
    nextEntry: string,
    nextExit: string,
    nextSize: string,
    nextPos: TradePosition
  ) => {
    const entry = parseFloat(nextEntry);
    const exit = parseFloat(nextExit);
    const sz = parseFloat(nextSize) || 1;

    if (!isNaN(entry) && !isNaN(exit) && entry > 0) {
      const calculatedPnl = nextPos === 'LONG' ? (exit - entry) * sz : (entry - exit) * sz;
      setPnl(calculatedPnl.toFixed(2));
      if (calculatedPnl > 0.0001) {
        setResult('WIN');
      } else if (calculatedPnl < -0.0001) {
        setResult('LOSS');
      } else {
        setResult('BE');
      }
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const entry = parseFloat(entryPrice);
    const exit = parseFloat(exitPrice);
    const sz = parseFloat(size);
    const parsedPnl = parseFloat(pnl);

    if (!pair.trim()) {
      setErrorMessage('Asset pair / symbol is required.');
      return;
    }

    if (isNaN(entry) || isNaN(exit) || isNaN(sz) || isNaN(parsedPnl)) {
      setErrorMessage('Entry, exit, size, and P&L must be valid numbers.');
      return;
    }

    try {
      setIsSubmitting(true);
      await onSubmit({
        pair: pair.trim().toUpperCase(),
        position,
        trade_date: new Date(tradeDate).toISOString(),
        entry_price: entry,
        exit_price: exit,
        size: sz,
        pnl: parsedPnl,
        result,
        notes: notes.trim() || null,
      });

      // Reset form
      setPair('');
      setEntryPrice('');
      setExitPrice('');
      setSize('1');
      setPnl('');
      setNotes('');
      onClose();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save trade.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
          <div>
            <h2 className="text-lg font-bold text-zinc-100">Log New Trade</h2>
            <p className="text-xs text-zinc-400">Enter the details of your trade execution</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
            aria-label="Close modal"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mx-6 mt-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
            {errorMessage}
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Pair & Position */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                Asset / Pair
              </label>
              <input
                type="text"
                placeholder="e.g. BTCUSDT, XAUUSD"
                value={pair}
                onChange={(e) => setPair(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-800/80 border border-zinc-700 text-zinc-100 text-sm placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                Position
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPosition('LONG');
                    recalculatePnl(entryPrice, exitPrice, size, 'LONG');
                  }}
                  className={`py-2 text-xs font-semibold rounded-xl border transition-all ${
                    position === 'LONG'
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                      : 'bg-zinc-800/50 border-zinc-700 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  ▲ LONG / BUY
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPosition('SHORT');
                    recalculatePnl(entryPrice, exitPrice, size, 'SHORT');
                  }}
                  className={`py-2 text-xs font-semibold rounded-xl border transition-all ${
                    position === 'SHORT'
                      ? 'bg-rose-500/20 border-rose-500 text-rose-400'
                      : 'bg-zinc-800/50 border-zinc-700 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  ▼ SHORT / SELL
                </button>
              </div>
            </div>
          </div>

          {/* Trade Date */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
              Trade Date
            </label>
            <input
              type="datetime-local"
              value={tradeDate}
              onChange={(e) => setTradeDate(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-800/80 border border-zinc-700 text-zinc-100 text-sm focus:outline-none focus:border-zinc-500 transition-colors"
            />
          </div>

          {/* Entry, Exit, Size */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                Entry Price
              </label>
              <input
                type="number"
                step="any"
                placeholder="0.00"
                value={entryPrice}
                onChange={(e) => {
                  setEntryPrice(e.target.value);
                  recalculatePnl(e.target.value, exitPrice, size, position);
                }}
                required
                className="w-full px-3 py-2 rounded-xl bg-zinc-800/80 border border-zinc-700 text-zinc-100 text-sm placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                Exit Price
              </label>
              <input
                type="number"
                step="any"
                placeholder="0.00"
                value={exitPrice}
                onChange={(e) => {
                  setExitPrice(e.target.value);
                  recalculatePnl(entryPrice, e.target.value, size, position);
                }}
                required
                className="w-full px-3 py-2 rounded-xl bg-zinc-800/80 border border-zinc-700 text-zinc-100 text-sm placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                Size / Lot
              </label>
              <input
                type="number"
                step="any"
                placeholder="1"
                value={size}
                onChange={(e) => {
                  setSize(e.target.value);
                  recalculatePnl(entryPrice, exitPrice, e.target.value, position);
                }}
                required
                className="w-full px-3 py-2 rounded-xl bg-zinc-800/80 border border-zinc-700 text-zinc-100 text-sm placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition-colors"
              />
            </div>
          </div>

          {/* PnL & Result */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                Net P&amp;L ($ / Pts)
              </label>
              <input
                type="number"
                step="any"
                placeholder="0.00"
                value={pnl}
                onChange={(e) => {
                  setPnl(e.target.value);
                  const val = parseFloat(e.target.value);
                  if (!isNaN(val)) {
                    if (val > 0.0001) setResult('WIN');
                    else if (val < -0.0001) setResult('LOSS');
                    else setResult('BE');
                  }
                }}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-800/80 border border-zinc-700 text-zinc-100 text-sm placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition-colors font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                Outcome
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['WIN', 'LOSS', 'BE'] as TradeResult[]).map((res) => (
                  <button
                    key={res}
                    type="button"
                    onClick={() => setResult(res)}
                    className={`py-2 text-xs font-semibold rounded-xl border transition-all ${
                      result === res
                        ? res === 'WIN'
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                          : res === 'LOSS'
                          ? 'bg-rose-500/20 border-rose-500 text-rose-400'
                          : 'bg-zinc-700/60 border-zinc-500 text-zinc-200'
                        : 'bg-zinc-800/50 border-zinc-700 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {res}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
              Setup Notes / Reflection
            </label>
            <textarea
              rows={3}
              placeholder="Setup description, indicator confirmation, rule adherence, emotions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-800/80 border border-zinc-700 text-zinc-100 text-sm placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition-colors resize-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white rounded-xl transition-all shadow-md hover:shadow-emerald-900/30 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save Trade'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
