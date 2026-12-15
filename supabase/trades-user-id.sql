    -- Run this once in the Supabase SQL Editor.
    -- Your existing trades table is missing user_id, so its RLS policy cannot
    -- associate a new trade with the signed-in user.

    ALTER TABLE public.trades
    ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

    ALTER TABLE public.trades
    ADD COLUMN IF NOT EXISTS risk_percentage NUMERIC;

    ALTER TABLE public.trades
    ADD COLUMN IF NOT EXISTS profit_percentage NUMERIC;

    CREATE INDEX IF NOT EXISTS idx_trades_user_id ON public.trades(user_id);

    ALTER TABLE public.trades ENABLE ROW LEVEL SECURITY;

    DROP POLICY IF EXISTS "Users can view their own trades" ON public.trades;
    CREATE POLICY "Users can view their own trades"
    ON public.trades FOR SELECT
    USING (auth.uid() = user_id);

    DROP POLICY IF EXISTS "Users can insert their own trades" ON public.trades;
    CREATE POLICY "Users can insert their own trades"
    ON public.trades FOR INSERT
    WITH CHECK (auth.uid() = user_id);

    DROP POLICY IF EXISTS "Users can update their own trades" ON public.trades;
    CREATE POLICY "Users can update their own trades"
    ON public.trades FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

    DROP POLICY IF EXISTS "Users can delete their own trades" ON public.trades;
    CREATE POLICY "Users can delete their own trades"
    ON public.trades FOR DELETE
    USING (auth.uid() = user_id);
