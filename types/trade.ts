export type TradePosition = 'LONG' | 'SHORT';
export type TradeResult = 'WIN' | 'LOSS' | 'BE';

export interface Trade {
  id: string;
  created_at?: string;
  trade_date: string;
  pair: string;
  position: TradePosition;
  entry_price: number;
  exit_price: number;
  size: number;
  pnl: number;
  risk_percentage?: number;
  profit_percentage?: number;
  result_r?: number;
  result: TradeResult;
  notes?: string | null;
}

export type NewTradeInput = Omit<Trade, 'id' | 'created_at'>;

export interface TradeStats {
  totalTrades: number;
  winCount: number;
  lossCount: number;
  beCount: number;
  winRate: number;
  totalPnl: number;
  averagePnl: number;
  profitFactor: number;
}
