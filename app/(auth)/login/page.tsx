'use client';

import { Suspense, useState } from 'react';
import { login } from '../auth-actions';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

function LoginForm() {
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const callbackError =
    searchParams.get('error') === 'callback'
      ? 'Login could not be completed. The link may have expired; please try again.'
      : null;

  async function handleSubmit(formData: FormData) {
    setError(null);
    setIsLoading(true);
    try {
      const result = await login(formData);
      if (result?.error) {
        setError(result.error);
      }
    } catch {
      // redirect throws an error in Next.js, which is expected behavior
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="animate-enter-scale glass-surface rounded-[24px] p-7 sm:p-8">
      <div className="mb-7">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
          Welcome back
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
          Sign in to your account
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Enter your email and password to continue.
        </p>
      </div>

      <form action={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="email" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="name@example.com"
            className="glass-input w-full rounded-xl px-3.5 py-3 text-sm placeholder:text-zinc-400 dark:placeholder:text-zinc-500"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
            className="glass-input w-full rounded-xl px-3.5 py-3 text-sm placeholder:text-zinc-400 dark:placeholder:text-zinc-500"
          />
        </div>

        {(error || callbackError) && (
          <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-600 dark:text-rose-400">
            {error || callbackError}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="glass-sheen w-full rounded-xl bg-zinc-950 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-black/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-black/20 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:shadow-white/10 dark:hover:bg-zinc-200 dark:focus:ring-white/30"
        >
          {isLoading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <div className="mt-4 flex justify-end">
        <Link
          href="/forgot-password"
          className="glass-button group inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium focus:outline-none"
        >
          Forgot password?
          <span aria-hidden="true" className="text-sm leading-none transition-transform group-hover:translate-x-0.5">→</span>
        </Link>
      </div>

      <p className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
        Don&apos;t have an account?{' '}
        <Link
          href="/register"
          className="font-semibold text-zinc-950 underline-offset-4 transition hover:underline dark:text-white"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
