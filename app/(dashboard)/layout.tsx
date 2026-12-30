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
    <div className="theme-shell relative isolate min-h-screen flex flex-col md:flex-row transition-colors duration-300">
      {/* Monochrome ambient lighting & subtle grid */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="monochrome-grid absolute inset-0 opacity-65 [mask-image:radial-gradient(ellipse_at_top_left,black_20%,transparent_75%)]" />
        <div className="animate-float-slow absolute -top-40 left-1/2 md:left-64 -translate-x-1/2 w-[620px] h-[380px] bg-zinc-950/[0.045] dark:bg-white/[0.07] blur-[130px] rounded-full" />
        <div className="animate-float-reverse absolute bottom-0 right-0 w-[420px] h-[320px] bg-zinc-900/[0.035] dark:bg-white/[0.035] blur-[120px] rounded-full" />
      </div>

      {/* Sidebar Navigation Component */}
      <DashboardSidebar userEmail={user?.email || ''} userName={displayName} />

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 flex min-w-0 flex-col">
        <main className="flex-1 max-w-[88rem] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-5 sm:py-7">
          {children}
        </main>
      </div>
    </div>
  );
}
