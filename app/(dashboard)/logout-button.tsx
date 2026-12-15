'use client';

import { logout } from '@/app/(auth)/auth-actions';

export function LogoutButton() {
  return (
    <button
      onClick={() => logout()}
      className="px-3 py-1.5 rounded-md text-sm text-zinc-400 hover:text-white hover:bg-zinc-800/60 transition"
    >
      Log out
    </button>
  );
}
