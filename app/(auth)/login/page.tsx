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
    <div className="rounded-[22px] border border-zinc-700/80 bg-zinc-900 p-7 shadow-2xl shadow-black/40 backdrop-blur-sm sm:p-8">
      <div className="mb-7">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">Welcome back</p>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Sign in to your account</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Enter your email and password to continue.
        </p>
      </div>

      <form action={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="email" className="block text-sm font-medium text-zinc-300">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="name@example.com"
            className="w-full rounded-xl border border-zinc-700/80 bg-zinc-950/60 px-3.5 py-3 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-white/10"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className="block text-sm font-medium text-zinc-300">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
            className="w-full rounded-xl border border-zinc-700/80 bg-zinc-950/60 px-3.5 py-3 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-white/10"
          />
        </div>

        {(error || callbackError) && (
          <div className="rounded-lg bg-red-500/10 border border-red-500/20 px-3.5 py-2.5 text-sm text-red-400">
            {error || callbackError}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded-xl bg-white px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200 focus:outline-none focus:ring-2 focus:ring-white/30 focus:ring-offset-2 focus:ring-offset-zinc-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <div className="mt-4 flex justify-end">
        <Link
          href="/forgot-password"
          className="group inline-flex items-center gap-1.5 rounded-lg border border-zinc-700/70 px-2.5 py-1.5 text-xs font-medium text-zinc-400 transition hover:border-zinc-500 hover:bg-zinc-800/70 hover:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-white/20"
        >
          Forgot password?
          <span aria-hidden="true" className="text-sm leading-none transition-transform group-hover:translate-x-0.5">→</span>
        </Link>
      </div>

      <p className="mt-6 text-center text-sm text-zinc-400">
        Don&apos;t have an account?{' '}
        <Link
          href="/register"
          className="text-emerald-400 hover:text-emerald-300 font-medium transition"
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
