'use client';

import { useEffect } from 'react';

function applyTheme(theme: 'light' | 'dark') {
  const root = document.documentElement;

  root.classList.remove('dark', 'light-theme');
  root.dataset.theme = theme;
  root.classList.add(theme === 'dark' ? 'dark' : 'light-theme');
  root.style.colorScheme = theme;
}

export function ThemeInitializer() {
  useEffect(() => {
    const savedTheme = window.localStorage.getItem('ledgely-theme');
    const theme = savedTheme === 'dark' || savedTheme === 'light'
      ? savedTheme
      : window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';

    applyTheme(theme);
  }, []);

  return null;
}
