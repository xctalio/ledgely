import { createClient } from '@/lib/supabase/server';
import { DashboardSidebar } from './sidebar';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const displayName =
    (user?.user_metadata?.display_name as string) ||
    (user?.user_metadata?.full_name as string) ||
    (user?.user_metadata?.name as string) ||
    '';

  return (
    <div className="theme-shell min-h-screen flex flex-col md:flex-row transition-colors duration-300">
      {/* Background glow subtle */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute -top-40 left-1/2 md:left-64 -translate-x-1/2 w-[600px] h-[350px] bg-emerald-500/8 dark:bg-emerald-500/8 blur-[130px] rounded-full" />
      </div>

      {/* Sidebar Navigation Component */}
      <DashboardSidebar userEmail={user?.email || ''} userName={displayName} />

      {/* Main Content Area */}
      <div className="flex-1 flex min-w-0 flex-col">
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
