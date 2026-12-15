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
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300"
        >
          Display Name
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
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
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm placeholder:text-zinc-400 dark:placeholder:text-zinc-500 sm:max-w-md"
          />
          <button
            type="submit"
            disabled={loading || isUnchanged || !name.trim()}
            className="glass-sheen inline-flex items-center justify-center rounded-xl bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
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
          className={`animate-enter-up rounded-xl px-3.5 py-2.5 text-xs font-medium ${
            status.type === 'success'
              ? 'glass-surface-subtle border border-black/15 text-zinc-900 dark:border-white/20 dark:text-zinc-100'
              : 'border border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400'
          }`}
        >
          {status.message}
        </div>
      )}
    </form>
  );
}
