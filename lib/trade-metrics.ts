import { Trade, TradeResult } from '@/types/trade';

/**
 * The database has historically stored results as lowercase values
 * ("win", "loss", "breakeven") while the app writes uppercase ones.
 * Normalising at the edges keeps every screen consistent.
 */
export function normalizeResult(result: unknown): TradeResult {
  const value = String(result ?? '').trim().toLowerCase();

  if (value === 'win' || value === 'w') return 'WIN';
  if (value === 'loss' || value === 'l' || value === 'lose') return 'LOSS';
  return 'BE';
}

export function resultFromProfit(profitPercent: number): TradeResult {
  if (profitPercent > 0.0001) return 'WIN';
  if (profitPercent < -0.0001) return 'LOSS';
  return 'BE';
}

export function calculateR(profitPercent?: number | null, riskPercent?: number | null): number {
  const profit = Number(profitPercent);
  const risk = Number(riskPercent);

  if (!Number.isFinite(profit) || !Number.isFinite(risk) || risk <= 0) {
    return 0;
  }

  return profit / risk;
}

/**
 * R is derived from the profit/risk inputs when they are available. Older
 * rows sometimes only have a stored `result_r`, so it is used as a fallback.
 */
export function getTradeR(
  trade: Pick<Trade, 'result_r' | 'profit_percentage' | 'risk_percentage'>
): number {
  const computed = calculateR(trade.profit_percentage, trade.risk_percentage);
  if (computed !== 0) return computed;

  const saved = Number(trade.result_r);
  return Number.isFinite(saved) ? saved : 0;
}

export function formatR(value: number, digits = 2): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe > 0 ? '+' : ''}${safe.toFixed(digits)}R`;
}
