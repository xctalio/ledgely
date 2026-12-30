-- Run this migration in the Supabase SQL editor.
-- It adds multi-image and external-link attachments to each trade.

CREATE TABLE IF NOT EXISTS public.trade_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trade_id UUID NOT NULL REFERENCES public.trades(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('image', 'link')),
  url TEXT NOT NULL,
  name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_trade_attachments_trade_id
  ON public.trade_attachments(trade_id);

ALTER TABLE public.trade_attachments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own trade attachments" ON public.trade_attachments;
CREATE POLICY "Users can view their own trade attachments"
  ON public.trade_attachments FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own trade attachments" ON public.trade_attachments;
CREATE POLICY "Users can insert their own trade attachments"
  ON public.trade_attachments FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1
      FROM public.trades
      WHERE trades.id = trade_id
        AND trades.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can delete their own trade attachments" ON public.trade_attachments;
CREATE POLICY "Users can delete their own trade attachments"
  ON public.trade_attachments FOR DELETE
  USING (auth.uid() = user_id);

INSERT INTO storage.buckets (id, name, public)
VALUES ('trade-attachments', 'trade-attachments', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Users can upload trade attachments" ON storage.objects;
CREATE POLICY "Users can upload trade attachments"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'trade-attachments' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Users can read trade attachments" ON storage.objects;
CREATE POLICY "Users can read trade attachments"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'trade-attachments' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Users can delete trade attachments" ON storage.objects;
CREATE POLICY "Users can delete trade attachments"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'trade-attachments' AND (storage.foldername(name))[1] = auth.uid()::text);
