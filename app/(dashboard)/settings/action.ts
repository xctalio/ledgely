'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export async function updateDisplayName(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Your session has expired. Please sign in again.' };
  }

  const displayName = (formData.get('displayName') as string)?.trim();

  if (!displayName || displayName.length < 2) {
    return { error: 'Name must be at least 2 characters.' };
  }

  if (displayName.length > 50) {
    return { error: 'Name must not exceed 50 characters.' };
  }

  const { error } = await supabase.auth.updateUser({
    data: { display_name: displayName },
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/settings');
  revalidatePath('/', 'layout');
  return { success: true };
}