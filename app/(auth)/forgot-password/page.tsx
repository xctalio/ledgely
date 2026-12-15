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
    <div className="rounded-[22px] border border-zinc-700/80 bg-zinc-900 p-7 shadow-2xl shadow-black/40 backdrop-blur-sm sm:p-8">
      <div className="mb-7">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">Account recovery</p>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Reset your password</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Enter your email and we&apos;ll send you a link to reset your password.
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

        {error && (
          <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-400">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-300">
            {success}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded-xl bg-white px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200 focus:outline-none focus:ring-2 focus:ring-white/30 focus:ring-offset-2 focus:ring-offset-zinc-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? 'Sending...' : 'Send reset link'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-zinc-400">
        Remember your password?{' '}
        <Link
          href="/login"
          className="text-emerald-400 hover:text-emerald-300 font-medium transition"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
