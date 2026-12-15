import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Trade } from '@/types/trade';
import { EditTradeForm } from './EditTradeForm';

export default async function EditTradePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) notFound();

  const { data, error } = await supabase
    .from('trades')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single();

  if (error || !data) notFound();

  return <EditTradeForm trade={data as Trade} />;
}
