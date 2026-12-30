-- ==========================================
-- Ledgely Trading Journal - Database Schema
-- Safe, idempotent migration (NO DROP TABLE).
-- Run this script in your Supabase SQL Editor.
-- ==========================================

-- 1. Create Trades Table (matches app code: pair, position, exit_price, size, pnl, WIN/LOSS/BE)
CREATE TABLE IF NOT EXISTS public.trades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  pair TEXT NOT NULL,
  position TEXT NOT NULL CHECK (position IN ('LONG', 'SHORT')),
  entry_price NUMERIC NOT NULL DEFAULT 0,
  exit_price NUMERIC NOT NULL DEFAULT 0,
  size NUMERIC NOT NULL DEFAULT 0,
  risk_percentage NUMERIC,
  profit_percentage NUMERIC,
  pnl NUMERIC NOT NULL DEFAULT 0,
  result_r NUMERIC,
  result TEXT NOT NULL CHECK (result IN ('WIN', 'LOSS', 'BE')),
  notes TEXT,
  trade_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Ensure newer columns exist on older databases without losing data
ALTER TABLE public.trades
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS risk_percentage NUMERIC,
  ADD COLUMN IF NOT EXISTS profit_percentage NUMERIC,
  ADD COLUMN IF NOT EXISTS result_r NUMERIC,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

-- 2. Create Trade Reviews Table (optional, preserved without DROP)
CREATE TABLE IF NOT EXISTS public.trade_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trade_id UUID NOT NULL UNIQUE REFERENCES public.trades(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  followed_plan BOOLEAN NOT NULL DEFAULT false,
  valid_setup BOOLEAN NOT NULL DEFAULT false,
  followed_risk_rule BOOLEAN NOT NULL DEFAULT false,
  execution_score INTEGER CHECK (execution_score BETWEEN 1 AND 5),
  mistake TEXT,
  lesson TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_trades_user_id ON public.trades(user_id);
CREATE INDEX IF NOT EXISTS idx_trades_trade_date ON public.trades(trade_date DESC);
CREATE INDEX IF NOT EXISTS idx_trade_reviews_trade_id ON public.trade_reviews(trade_id);
CREATE INDEX IF NOT EXISTS idx_trade_reviews_user_id ON public.trade_reviews(user_id);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trade_reviews ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies for Trades (idempotent)
DROP POLICY IF EXISTS "Users can view their own trades" ON public.trades;
CREATE POLICY "Users can view their own trades"
  ON public.trades
  FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own trades" ON public.trades;
CREATE POLICY "Users can insert their own trades"
  ON public.trades
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own trades" ON public.trades;
CREATE POLICY "Users can update their own trades"
  ON public.trades
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own trades" ON public.trades;
CREATE POLICY "Users can delete their own trades"
  ON public.trades
  FOR DELETE
  USING (auth.uid() = user_id);

-- 6. RLS Policies for Trade Reviews (idempotent)
DROP POLICY IF EXISTS "Users can view their own trade reviews" ON public.trade_reviews;
CREATE POLICY "Users can view their own trade reviews"
  ON public.trade_reviews
  FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own trade reviews" ON public.trade_reviews;
CREATE POLICY "Users can insert their own trade reviews"
  ON public.trade_reviews
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own trade reviews" ON public.trade_reviews;
CREATE POLICY "Users can update their own trade reviews"
  ON public.trade_reviews
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own trade reviews" ON public.trade_reviews;
CREATE POLICY "Users can delete their own trade reviews"
  ON public.trade_reviews
  FOR DELETE
  USING (auth.uid() = user_id);

-- 7. Trigger to automatically update updated_at (non-destructive)
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_trade_updated ON public.trades;
CREATE TRIGGER on_trade_updated
  BEFORE UPDATE ON public.trades
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS on_trade_review_updated ON public.trade_reviews;
CREATE TRIGGER on_trade_review_updated
  BEFORE UPDATE ON public.trade_reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();
