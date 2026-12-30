import { ProfilePictureForm } from '@/components/ProfileAvatar';
import { ProfileNameForm } from '@/components/ProfileNameForm';
import { createClient } from '@/lib/supabase/server';
import { ThemeToggle } from '../theme-toggle';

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
    <div className="mx-auto max-w-4xl animate-in space-y-5 fade-in duration-300">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-zinc-400 dark:text-zinc-500">
          Preferences
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-[-0.035em] text-zinc-950 dark:text-white">
          Settings
        </h1>
        <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          Manage your profile, account identity, and workspace appearance.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_290px]">
        <section
          style={{ '--delay': '60ms' } as React.CSSProperties}
          className="animate-enter-up glass-surface rounded-2xl"
        >
          <div className="border-b border-black/[0.07] p-5 dark:border-white/[0.08] sm:p-6">
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">Profile</h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Update how you appear inside the journal.
            </p>
          </div>
          <div className="space-y-6 p-5 sm:p-6">
            <ProfilePictureForm email={email} initial={initial} />
            <div className="border-t border-black/[0.07] pt-6 dark:border-white/[0.08]">
              <ProfileNameForm currentName={displayName} email={email} />
            </div>
          </div>
        </section>

        <aside className="space-y-3">
          <section
            style={{ '--delay': '120ms' } as React.CSSProperties}
            className="animate-enter-up glass-surface rounded-2xl p-5"
          >
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">Account</h2>
            <dl className="mt-4 space-y-3">
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Email
                </dt>
                <dd className="mt-1 break-all text-xs font-medium text-zinc-800 dark:text-zinc-200">
                  {email || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Display name
                </dt>
                <dd className="mt-1 text-xs font-medium text-zinc-800 dark:text-zinc-200">
                  {displayName || email.split('@')[0] || 'Trader'}
                </dd>
              </div>
            </dl>
          </section>

          <section
            style={{ '--delay': '170ms' } as React.CSSProperties}
            className="animate-enter-up glass-surface rounded-2xl p-5"
          >
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">Appearance</h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Switch between light and dark mode.
            </p>
            <div className="mt-4">
              <ThemeToggle />
            </div>
          </section>

          <section
            style={{ '--delay': '220ms' } as React.CSSProperties}
            className="animate-enter-up glass-surface-subtle rounded-2xl p-4"
          >
            <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Privacy
            </p>
            <p className="mt-2 text-[11px] leading-5 text-zinc-500 dark:text-zinc-400">
              Your trades and attachments are private to your account and protected by row-level security.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
