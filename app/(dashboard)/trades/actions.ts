'use server';

import { createClient } from '@/lib/supabase/server';
import { NewTradeInput, TradePosition, TradeResult } from '@/types/trade';

interface UpdateTradeInput {
  id: string;
  pair: string;
  position: TradePosition;
  trade_date: string;
  risk_percentage: number;
  pnl: number;
  profit_percentage: number;
  result: TradeResult;
  notes: string | null;
}

export async function createTradeForUser(input: NewTradeInput) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Your session has expired. Please sign in again.');
  }

  const databaseTrade = {
    user_id: user.id,
    pair: input.pair,
    position: input.position,
    entry_price: input.entry_price || 0,
    exit_price: input.exit_price || 0,
    size: input.size || 0,
    risk_percentage: input.risk_percentage ?? null,
    profit_percentage: input.profit_percentage ?? null,
    pnl: input.pnl,
    result: input.result,
    notes: input.notes ?? null,
    trade_date: input.trade_date,
  };

  const { data, error } = await supabase
    .from('trades')
    .insert(databaseTrade)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return { tradeId: data.id, userId: user.id };
}

export async function updateTradeForUser(input: UpdateTradeInput) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Your session has expired. Please sign in again.');
  }

  const { error } = await supabase
    .from('trades')
    .update({
      pair: input.pair,
      position: input.position,
      trade_date: input.trade_date,
      size: input.risk_percentage,
      risk_percentage: input.risk_percentage,
      pnl: input.pnl,
      profit_percentage: input.profit_percentage,
      result: input.result,
      notes: input.notes,
    })
    .eq('id', input.id)
    .eq('user_id', user.id);

  if (error) throw new Error(error.message);
}
