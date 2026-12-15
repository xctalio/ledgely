'use client';

import React, { useState } from 'react';
import { updateDisplayName } from '@/app/(dashboard)/settings/action';

interface ProfileNameFormProps {
  currentName?: string;
  email?: string;
}

export function ProfileNameForm({ currentName = '', email = '' }: ProfileNameFormProps) {
  const [name, setName] = useState(currentName);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    const formData = new FormData();
    formData.append('displayName', name);

    try {
      const res = await updateDisplayName(formData);
      if (res?.error) {
        setStatus({ type: 'error', message: res.error });
      } else {
        setStatus({ type: 'success', message: 'Name updated successfully.' });
        setTimeout(() => setStatus(null), 3000);
      }
    } catch {
      setStatus({ type: 'error', message: 'Failed to update name. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const isUnchanged = name.trim() === currentName.trim();

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="displayName"
          className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 mb-1.5"
        >
          Display Name
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            id="displayName"
            name="displayName"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (status) setStatus(null);
            }}
            placeholder={email ? email.split('@')[0] : 'Enter your name'}
            maxLength={50}
            required
            className="w-full sm:max-w-md rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-950 placeholder-zinc-400 outline-none transition focus:border-zinc-400 focus:bg-white focus:ring-2 focus:ring-zinc-950/5 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-zinc-600 dark:focus:bg-zinc-900 dark:focus:ring-white/5"
          />
          <button
            type="submit"
            disabled={loading || isUnchanged || !name.trim()}
            className="inline-flex items-center justify-center rounded-xl bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
        <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          This is how your name will appear on the sidebar and your profile.
        </p>
      </div>

      {status && (
        <div
          className={`rounded-xl px-3.5 py-2.5 text-xs font-medium ${
            status.type === 'success'
              ? 'border border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/40 dark:bg-emerald-950/20 dark:text-emerald-400'
              : 'border border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800/40 dark:bg-rose-950/20 dark:text-rose-400'
          }`}
        >
          {status.message}
        </div>
      )}
    </form>
  );
}

