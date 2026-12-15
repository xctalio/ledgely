'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

function ResetPasswordForm() {
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [hasRecoverySession, setHasRecoverySession] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    const checkRecoverySession = async () => {
      const { data } = await supabase.auth.getSession();
      setHasRecoverySession(Boolean(data.session));
      setIsCheckingSession(false);
    };

    checkRecoverySession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setHasRecoverySession(Boolean(session));
      setIsCheckingSession(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleSubmit(formData: FormData) {
    const password = (formData.get('password') as string) ?? '';
    const confirmPassword = (formData.get('confirmPassword') as string) ?? '';

    setError(null);
    setSuccess(null);

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);

    try {
      const supabase = createClient();
      const { error: resetError } = await supabase.auth.updateUser({ password });

      if (resetError) {
        setError(resetError.message);
        return;
      }

      setSuccess('Password updated successfully. You can sign in now.');
    } finally {
      setIsLoading(false);
    }
  }

  if (isCheckingSession) {
    return (
      <div className="rounded-[22px] border border-zinc-700/80 bg-zinc-900 p-7 text-sm text-zinc-400 shadow-2xl shadow-black/40 backdrop-blur-sm sm:p-8">
        Checking your reset link...
      </div>
    );
  }

  if (!hasRecoverySession) {
    return (
      <div className="rounded-[22px] border border-zinc-700/80 bg-zinc-900 p-7 shadow-2xl shadow-black/40 backdrop-blur-sm sm:p-8">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">Account recovery</p>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Invalid link</h1>
        <p className="mt-2 text-sm text-zinc-400">
          The password reset link is missing or has expired.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex text-sm font-medium text-emerald-400 hover:text-emerald-300"
        >
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-[22px] border border-zinc-700/80 bg-zinc-900 p-7 shadow-2xl shadow-black/40 backdrop-blur-sm sm:p-8">
      <div className="mb-7">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">Account recovery</p>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Create a new password</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Enter your new password below.
        </p>
      </div>

      <form action={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="password" className="block text-sm font-medium text-zinc-300">
            New password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="new-password"
            placeholder="At least 6 characters"
            className="w-full rounded-xl border border-zinc-700/80 bg-zinc-950/60 px-3.5 py-3 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-white/10"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-zinc-300">
            Confirm password
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            required
            autoComplete="new-password"
            placeholder="Repeat your password"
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
          disabled={isLoading || !!success}
          className="w-full rounded-xl bg-white px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200 focus:outline-none focus:ring-2 focus:ring-white/30 focus:ring-offset-2 focus:ring-offset-zinc-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? 'Updating...' : 'Update password'}
        </button>
      </form>

      {success && (
        <p className="mt-6 text-center text-sm text-zinc-400">
          <Link href="/login" className="text-emerald-400 hover:text-emerald-300 font-medium transition">
            Back to sign in
          </Link>
        </p>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}
