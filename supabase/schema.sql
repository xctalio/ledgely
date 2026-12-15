-- ==========================================
-- Simple Trading Journal - Database Schema
-- Run this script in your Supabase SQL Editor
-- ==========================================

-- WARNING: This will DROP existing tables and recreate them.
-- All existing data in trades and trade_reviews will be lost.

-- 0. Drop existing tables (if any) to start fresh
DROP TABLE IF EXISTS public.trade_reviews CASCADE;
DROP TABLE IF EXISTS public.trades CASCADE;

-- Also drop the trigger function if it exists from a previous run
DROP FUNCTION IF EXISTS public.handle_updated_at() CASCADE;

-- 1. Create Trades Table
CREATE TABLE public.trades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  symbol TEXT NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('long', 'short')),
  entry_price NUMERIC NOT NULL,
  stop_loss NUMERIC NOT NULL,
  take_profit NUMERIC NOT NULL,
  risk_percentage NUMERIC,
  profit_percentage NUMERIC,
  result_r NUMERIC,
  result TEXT CHECK (result IN ('win', 'loss', 'breakeven')),
  setup TEXT,
  notes TEXT,
  screenshot_url TEXT,
  trade_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Create Trade Reviews Table
CREATE TABLE public.trade_reviews (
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

-- 5. RLS Policies for Trades
CREATE POLICY "Users can view their own trades"
  ON public.trades
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own trades"
  ON public.trades
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own trades"
  ON public.trades
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own trades"
  ON public.trades
  FOR DELETE
  USING (auth.uid() = user_id);

-- 6. RLS Policies for Trade Reviews
CREATE POLICY "Users can view their own trade reviews"
  ON public.trade_reviews
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own trade reviews"
  ON public.trade_reviews
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own trade reviews"
  ON public.trade_reviews
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own trade reviews"
  ON public.trade_reviews
  FOR DELETE
  USING (auth.uid() = user_id);

-- 7. Trigger to automatically update updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_trade_updated
  BEFORE UPDATE ON public.trades
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER on_trade_review_updated
  BEFORE UPDATE ON public.trade_reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();
