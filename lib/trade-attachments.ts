import { createClient } from './supabase/client';

const supabase = createClient();

export interface TradeAttachmentInput {
  type: 'image' | 'link';
  url: string;
  name?: string;
}

export interface TradeGalleryItem {
  id: string;
  type: 'image' | 'link';
  url: string;
  name: string | null;
  created_at: string;
  trade: {
    id: string;
    pair: string;
    position: 'LONG' | 'SHORT';
    result: 'WIN' | 'LOSS' | 'BE';
    pnl: number;
    trade_date: string;
  } | null;
}

export async function saveTradeAttachments(
  tradeId: string,
  userId: string,
  attachments: Array<{ type: 'image' | 'link'; file?: File; url?: string; name?: string }>
) {
  const rows: TradeAttachmentInput[] = [];

  for (const attachment of attachments) {
    if (attachment.type === 'link' && attachment.url) {
      rows.push({ type: 'link', url: attachment.url, name: attachment.name });
      continue;
    }

    if (!attachment.file) continue;
    const extension = attachment.file.name.split('.').pop() || 'jpg';
    const path = `${userId}/${tradeId}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from('trade-attachments')
      .upload(path, attachment.file, { contentType: attachment.file.type, upsert: false });

    if (uploadError) throw new Error(uploadError.message);
    rows.push({ type: 'image', url: path, name: attachment.file.name });
  }

  if (rows.length === 0) return;

  const { error } = await supabase.from('trade_attachments').insert(
    rows.map((row) => ({ ...row, trade_id: tradeId, user_id: userId }))
  );

  if (error) throw new Error(error.message);
}

export async function fetchTradeGallery(): Promise<TradeGalleryItem[]> {
  const { data, error } = await supabase
    .from('trade_attachments')
    .select('id, type, url, name, created_at, trade:trades(id, pair, position, result, pnl, trade_date)')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);

  const items = (data || []) as unknown as TradeGalleryItem[];
  return Promise.all(
    items.map(async (item) => {
      if (item.type !== 'image') return item;

      const { data: signedUrl, error: signedUrlError } = await supabase.storage
        .from('trade-attachments')
        .createSignedUrl(item.url, 60 * 60);

      if (signedUrlError || !signedUrl) return item;
      return { ...item, url: signedUrl.signedUrl };
    })
  );
}
