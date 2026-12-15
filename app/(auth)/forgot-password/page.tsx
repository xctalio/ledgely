'use client';

import Link from 'next/link';
import { useState } from 'react';
import { requestPasswordReset } from '../auth-actions';

export default function ForgotPasswordPage() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    try {
      const result = await requestPasswordReset(formData);

      if (result?.error) {
        setError(result.error);
        return;
      }

      setSuccess(result.success ?? 'A password reset link has been sent.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="animate-enter-scale glass-surface rounded-[24px] p-7 sm:p-8">
      <div className="mb-7">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
          Account recovery
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
          Reset your password
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Enter your email and we&apos;ll send you a link to reset your password.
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

        {error && (
          <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-600 dark:text-rose-400">
            {error}
          </div>
        )}

        {success && (
          <div className="glass-surface-subtle rounded-xl border border-black/15 px-3.5 py-2.5 text-sm font-medium text-zinc-900 dark:border-white/20 dark:text-zinc-100">
            {success}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="glass-sheen w-full rounded-xl bg-zinc-950 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-black/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-black/20 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:shadow-white/10 dark:hover:bg-zinc-200 dark:focus:ring-white/30"
        >
          {isLoading ? 'Sending...' : 'Send reset link'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
        Remember your password?{' '}
        <Link
          href="/login"
          className="font-semibold text-zinc-950 underline-offset-4 transition hover:underline dark:text-white"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
