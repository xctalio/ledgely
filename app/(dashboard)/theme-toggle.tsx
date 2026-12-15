'use client';

import { useSyncExternalStore } from 'react';

type Theme = 'light' | 'dark';
const THEME_UPDATED_EVENT = 'ledgely-theme-updated';

interface ThemeToggleProps {
  compact?: boolean;
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.remove('dark', 'light-theme');
  root.dataset.theme = theme;
  root.classList.add(theme === 'dark' ? 'dark' : 'light-theme');
  root.style.colorScheme = theme;
}

function getInitialTheme(): Theme {
  const savedTheme = window.localStorage.getItem('ledgely-theme');
  if (savedTheme === 'dark' || savedTheme === 'light') return savedTheme;

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function subscribeToTheme(callback: () => void) {
  window.addEventListener(THEME_UPDATED_EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(THEME_UPDATED_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}

function getServerTheme(): Theme {
  return 'light';
}

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const theme = useSyncExternalStore(subscribeToTheme, getInitialTheme, getServerTheme);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    window.localStorage.setItem('ledgely-theme', nextTheme);
    applyTheme(nextTheme);
    window.dispatchEvent(new Event(THEME_UPDATED_EVENT));
  };

  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`inline-flex h-9 items-center gap-2 rounded-lg border border-zinc-200 bg-white text-xs font-medium text-zinc-600 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-white ${
        compact ? 'w-9 justify-center px-0' : 'w-full justify-between px-3'
      }`}
    >
      {isDark ? (
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ) : (
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
        </svg>
      )}
      {!compact && <span>{isDark ? 'Switch to light mode' : 'Switch to dark mode'}</span>}
    </button>
  );
}
