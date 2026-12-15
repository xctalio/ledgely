import { ProfilePictureForm } from '@/components/ProfileAvatar';
import { ProfileNameForm } from '@/components/ProfileNameForm';
import { createClient } from '@/lib/supabase/server';

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const email = user?.email ?? '';
  const displayName =
    (user?.user_metadata?.display_name as string) ||
    (user?.user_metadata?.full_name as string) ||
    (user?.user_metadata?.name as string) ||
    '';
  const initial = (displayName || email).charAt(0).toUpperCase() || 'T';

  return (
    <div className="mx-auto max-w-3xl space-y-8 animate-in fade-in duration-300">
      <div className="border-b border-black/[0.08] pb-6 dark:border-white/[0.08]">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
          Preferences
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
          Settings
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Manage your profile picture and account identity.
        </p>
      </div>

      <section style={{ '--delay': '60ms' } as React.CSSProperties} className="animate-enter-up glass-surface rounded-2xl">
        <div className="border-b border-black/[0.08] p-5 dark:border-white/[0.08] sm:p-6">
          <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">Profile</h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Manage your profile picture and account identity.
          </p>
        </div>
        <div className="space-y-6 p-5 sm:p-6">
          <ProfilePictureForm email={email} initial={initial} />
          <div className="border-t border-black/[0.08] pt-6 dark:border-white/[0.08]">
            <ProfileNameForm currentName={displayName} email={email} />
          </div>
        </div>
      </section>
    </div>
  );
}
