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
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-400">
          Preferences
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
          Settings
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Manage your profile picture and account identity.
        </p>
      </div>

      <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:shadow-none">
        <div className="border-b border-zinc-200 p-5 dark:border-zinc-800 sm:p-6">
          <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">Profile</h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Manage your profile picture and account identity.
          </p>
        </div>
        <div className="space-y-6 p-5 sm:p-6">
          <ProfilePictureForm email={email} initial={initial} />
          <div className="border-t border-zinc-200 pt-6 dark:border-zinc-800">
            <ProfileNameForm currentName={displayName} email={email} />
          </div>
        </div>
      </section>
    </div>
  );
}
