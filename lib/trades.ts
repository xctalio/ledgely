import { createClient } from './supabase/client';
import { normalizeResult } from './trade-metrics';
import { NewTradeInput, Trade, TradeStats } from '@/types/trade';

const supabase = createClient();

async function requireUserId(): Promise<string> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Your session has expired. Please sign in again.');
  }

  return user.id;
}

export async function fetchTrades(): Promise<Trade[]> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('trades')
    .select('*')
    .eq('user_id', userId)
    .order('trade_date', { ascending: false });

  if (error) {
    console.error('Error fetching trades:', error);
    throw new Error(error.message);
  }

  return (data as Trade[]) || [];
}

export async function createTrade(input: NewTradeInput): Promise<Trade> {
  const userId = await requireUserId();

  // The existing Supabase table uses the original journal column names.
  const databaseTrade = {
    user_id: userId,
    pair: input.pair,
    position: input.position,
    entry_price: input.entry_price || 0,
    exit_price: input.exit_price || 0,
    size: input.size || 0,
    pnl: input.pnl,
    result: input.result,
    notes: input.notes ?? null,
    trade_date: input.trade_date,
  };

  const { data, error } = await supabase
    .from('trades')
    .insert([databaseTrade])
    .select()
    .single();

  if (error) {
    console.error('Error creating trade:', error.message, error.details, error.hint);
    throw new Error(error.message || 'Unable to save trade. Check your Supabase table schema.');
  }

  return data as Trade;
}

export async function deleteTrade(id: string): Promise<void> {
  const userId = await requireUserId();
  const { error } = await supabase
    .from('trades')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);

  if (error) {
    console.error('Error deleting trade:', error);
    throw new Error(error.message);
  }
}

export function calculateTradeStats(trades: Trade[]): TradeStats {
  const totalTrades = trades.length;
  if (totalTrades === 0) {
    return {
      totalTrades: 0,
      winCount: 0,
      lossCount: 0,
      beCount: 0,
      winRate: 0,
      totalPnl: 0,
      averagePnl: 0,
      profitFactor: 0,
    };
  }

  let winCount = 0;
  let lossCount = 0;
  let beCount = 0;
  let totalPnl = 0;
  let grossProfit = 0;
  let grossLoss = 0;

  for (const t of trades) {
    totalPnl += t.pnl;
    if (t.result === 'WIN') {
      winCount++;
      if (t.pnl > 0) grossProfit += t.pnl;
    } else if (t.result === 'LOSS') {
      lossCount++;
      if (t.pnl < 0) grossLoss += Math.abs(t.pnl);
    } else {
      beCount++;
    }
  }

  const decisiveTrades = winCount + lossCount;
  const winRate = decisiveTrades > 0 ? (winCount / decisiveTrades) * 100 : 0;
  const averagePnl = totalTrades > 0 ? totalPnl / totalTrades : 0;
  const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? Infinity : 0;

  return {
    totalTrades,
    winCount,
    lossCount,
    beCount,
    winRate,
    totalPnl,
    averagePnl,
    profitFactor,
  };
}
