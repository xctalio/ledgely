'use client';

import { logout } from '@/app/(auth)/auth-actions';

export function LogoutButton() {
  return (
    <button
      onClick={() => logout()}
      className="glass-button rounded-xl px-3 py-1.5 text-sm font-medium"
    >
      Log out
    </button>
  );
}
