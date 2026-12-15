'use client';

import Link from 'next/link';
import { ChangeEvent, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';

interface ProfileAvatarProps {
  email: string;
  initial: string;
}

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const AVATAR_EVENT = 'ledgely-avatar-updated';

function subscribeToAvatar(callback: () => void) {
  window.addEventListener(AVATAR_EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(AVATAR_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}

function getAvatar(storageKey: string) {
  return window.localStorage.getItem(storageKey);
}

function getServerAvatar() {
  return null;
}

export function ProfileAvatar({ email, initial }: ProfileAvatarProps) {
  const storageKey = `ledgely-avatar:${email}`;
  const avatar = useSyncExternalStore(
    subscribeToAvatar,
    () => getAvatar(storageKey),
    getServerAvatar
  );

  return (
    <Link
      href="/settings"
      className="group relative flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-black/10 bg-black/[0.06] text-xs font-bold text-zinc-900 transition hover:ring-2 hover:ring-black/20 dark:border-white/15 dark:bg-white/[0.1] dark:text-white dark:hover:ring-white/30"
      title="Open profile settings"
      aria-label="Open profile settings"
    >
      {avatar ? (
        <Image src={avatar} alt="Profile" fill unoptimized sizes="28px" className="object-cover" />
      ) : (
        <span>{initial}</span>
      )}
      <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-[9px] text-white opacity-0 transition group-hover:opacity-100">
        View
      </span>
    </Link>
  );
}

export function ProfilePictureForm({ email, initial }: Omit<ProfileAvatarProps, 'collapsed'>) {
  const inputRef = useRef<HTMLInputElement>(null);
  const storageKey = `ledgely-avatar:${email}`;
  const avatar = useSyncExternalStore(
    subscribeToAvatar,
    () => getAvatar(storageKey),
    getServerAvatar
  );
  const [error, setError] = useState<string | null>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    setError(null);

    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.');
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError('Image must be smaller than 2 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      if (!result) return;
      window.localStorage.setItem(storageKey, result);
      window.dispatchEvent(new Event(AVATAR_EVENT));
    };
    reader.readAsDataURL(file);
  };

  const removeAvatar = () => {
    window.localStorage.removeItem(storageKey);
    setError(null);
    window.dispatchEvent(new Event(AVATAR_EVENT));
  };

  return (
    <div className="flex items-center gap-5">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="glass-surface-subtle group relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl text-2xl font-bold text-zinc-900 transition hover:ring-2 hover:ring-black/20 dark:text-white dark:hover:ring-white/30"
        title="Upload profile picture"
        aria-label="Upload profile picture"
      >
        {avatar ? (
          <Image src={avatar} alt="Profile" fill unoptimized sizes="96px" className="object-cover" />
        ) : (
          <span>{initial}</span>
        )}
        <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-[10px] font-medium text-white opacity-0 transition group-hover:opacity-100">
          Change
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleChange}
        className="hidden"
      />
      <div className="space-y-2">
        <p className="text-sm font-semibold text-zinc-950 dark:text-white">Profile picture</p>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">JPG, PNG, or GIF. Maximum 2 MB.</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="rounded-xl bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {avatar ? 'Change picture' : 'Upload picture'}
          </button>
          {avatar && (
            <button
              type="button"
              onClick={removeAvatar}
              className="glass-button rounded-xl px-3.5 py-2 text-xs font-medium hover:border-rose-500/40 hover:text-rose-600 dark:hover:text-rose-400"
              title="Remove profile picture"
              aria-label="Remove profile picture"
            >
              Remove
            </button>
          )}
        </div>
        {error && <p className="text-xs text-rose-500">{error}</p>}
      </div>
    </div>
  );
}
