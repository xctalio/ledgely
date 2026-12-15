'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logout } from '@/app/(auth)/auth-actions';
import { BrandLogo } from '@/components/BrandLogo';
import { ProfileAvatar } from '@/components/ProfileAvatar';
import { ThemeToggle } from './theme-toggle';

interface DashboardSidebarProps {
  userEmail: string;
  userName?: string;
}

export function DashboardSidebar({ userEmail, userName }: DashboardSidebarProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [journalOpen, setJournalOpen] = useState(pathname.startsWith('/trades') || pathname.startsWith('/gallery'));
  const navItems = [
    {
      href: '/dashboard',
      label: 'Dashboard',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.75}
            d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
          />
        </svg>
      ),
    },
    {
      href: '/trades',
      label: 'Trading Journal',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.75}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
      ),
    },
    {
      href: '/settings',
      label: 'Settings',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.75}
            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.75}
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
      ),
    },
  ];

  const username = userName?.trim() || (userEmail ? userEmail.split('@')[0] : 'Trader');
  const initial = username.charAt(0).toUpperCase();

  const handleLinkClick = () => {
    setMobileMenuOpen(false);
  };

  const isJournalActive = pathname.startsWith('/trades') || pathname.startsWith('/gallery');

  return (
    <>
      {/* ─── MOBILE TOP BAR ─── */}
      <header className="md:hidden sticky top-0 z-40 flex items-center justify-between px-4 h-14 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
        <Link href="/dashboard" className="flex items-center gap-2">
          <BrandLogo size="sm" className="rounded-lg" />
          <span className="text-base font-bold tracking-tight text-zinc-950 dark:text-white">Ledgely</span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 transition"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </header>

      {/* ─── MOBILE OVERLAY BACKDROP ─── */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden animate-in fade-in duration-200"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* ─── SIDEBAR CONTAINER (DESKTOP + MOBILE DRAWER) ─── */}
      <aside
        className={`
          fixed md:sticky top-0 bottom-0 left-0 z-50
          ${collapsed ? 'md:w-[76px]' : 'w-64 md:w-64'} h-screen
          bg-white/95 dark:bg-zinc-950/95 md:bg-white/90 md:dark:bg-zinc-950/90 backdrop-blur-xl
          border-r border-zinc-200 dark:border-zinc-800
          flex flex-col justify-between
          transition-[width,transform] duration-200 ease-out will-change-[width] overflow-visible
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* TOP SECTION: BRAND & NAVIGATION */}
        <div className="p-4 flex flex-col gap-6">
          {/* Logo & Brand Header */}
          <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} px-2 pt-2`}>
            <Link href="/dashboard" className="flex items-center gap-2.5 group">
              <BrandLogo size="md" className="group-hover:scale-105 transition-transform" />
              <div className={`overflow-hidden transition-opacity duration-150 ease-out ${collapsed ? 'absolute opacity-0' : 'relative opacity-100'}`}>
                <span className="text-base font-bold tracking-tight text-zinc-950 dark:text-white block leading-none">
                  Ledgely
                </span>
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium tracking-wide">
                  Trading Journal
                </span>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              className="hidden md:flex absolute -right-3 top-10 w-6 h-6 items-center justify-center rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white shadow-sm transition"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <svg className={`w-3.5 h-3.5 transition-transform ${collapsed ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* Mobile close button inside drawer */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* New Trade Quick Action Button */}
          <div className="px-1">
            <Link
              href="/trades/new"
              onClick={handleLinkClick}
              title={collapsed ? 'Log New Trade' : undefined}
              className={`flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl bg-zinc-950 dark:bg-white hover:bg-zinc-800 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 font-semibold text-xs tracking-tight active:scale-[0.98] transition-all ${collapsed ? 'md:px-0' : ''}`}
            >
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              <span className={`whitespace-nowrap transition-opacity duration-150 ease-out ${collapsed ? 'absolute opacity-0' : 'relative opacity-100'}`}>Log New Trade</span>
            </Link>
          </div>

          {/* Navigation Items */}
          <nav className="flex flex-col gap-1 px-1">
            <span className={`text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider px-3 mb-1 transition-opacity duration-150 ease-out ${collapsed ? 'absolute opacity-0' : 'relative opacity-100'}`}>
              Main Menu
            </span>
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));

              if (item.href === '/trades') {
                return (
                  <div key={item.href} className="relative group">
                    <div className={`flex items-center rounded-xl transition-all ${isJournalActive ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-950 dark:text-white' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-50 dark:hover:bg-zinc-900'}`}>
                      <Link
                        href={item.href}
                        onClick={handleLinkClick}
                        title={collapsed ? item.label : undefined}
                        className={`flex min-w-0 flex-1 items-center gap-3 px-3 py-2.5 text-xs font-medium ${collapsed ? 'justify-center' : ''}`}
                      >
                        <span className={`shrink-0 ${isJournalActive ? 'text-zinc-950 dark:text-white' : 'text-zinc-500 dark:text-zinc-400'}`}>
                          {item.icon}
                        </span>
                        <span className={`whitespace-nowrap transition-opacity duration-150 ease-out ${collapsed ? 'absolute opacity-0' : 'relative opacity-100 truncate'}`}>{item.label}</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => setJournalOpen(!journalOpen)}
                        className={`mr-2 p-1 text-zinc-400 dark:text-zinc-500 hover:text-zinc-950 dark:hover:text-white ${collapsed ? 'hidden' : 'block'}`}
                        aria-label="Toggle Trading Journal submenu"
                      >
                        <svg className={`w-3.5 h-3.5 transition-transform ${journalOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                    </div>
                    {journalOpen && !collapsed && (
                      <div className="ml-7 mt-1 border-l border-zinc-200 dark:border-zinc-800 pl-3 space-y-1">
                        <Link href="/trades" onClick={handleLinkClick} className="block rounded-lg px-3 py-2 text-xs text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-950 dark:hover:text-white">
                          All Trades
                        </Link>
                        <Link href="/trades/new" onClick={handleLinkClick} className="block rounded-lg px-3 py-2 text-xs text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-950 dark:hover:text-white">
                          New Trade
                        </Link>
                        <Link href="/gallery" onClick={handleLinkClick} className="block rounded-lg px-3 py-2 text-xs text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-950 dark:hover:text-white">
                          Trade Gallery
                        </Link>
                      </div>
                    )}
                    {collapsed && (
                      <div className="pointer-events-none absolute left-full top-0 z-50 ml-3 hidden w-36 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-2 shadow-xl group-hover:block">
                        <p className="px-2 py-1 text-xs font-semibold text-zinc-950 dark:text-white">{item.label}</p>
                        <Link href="/trades" className="mt-1 block rounded-lg px-2 py-1.5 text-xs text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-950 dark:hover:text-white">All Trades</Link>
                        <Link href="/trades/new" className="block rounded-lg px-2 py-1.5 text-xs text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-950 dark:hover:text-white">New Trade</Link>
                        <Link href="/gallery" className="block rounded-lg px-2 py-1.5 text-xs text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-950 dark:hover:text-white">Trade Gallery</Link>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={handleLinkClick}
                  title={collapsed ? item.label : undefined}
                  className={`
                    flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all
                    ${collapsed ? 'justify-center' : ''}
                    ${
                      isActive
                        ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-950 dark:text-white font-semibold'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-50 dark:hover:bg-zinc-900'
                    }
                  `}
                >
                  <span className={`shrink-0 ${isActive ? 'text-zinc-950 dark:text-white' : 'text-zinc-500 dark:text-zinc-400'}`}>
                    {item.icon}
                  </span>
                  <span className={`whitespace-nowrap transition-opacity duration-150 ease-out ${collapsed ? 'absolute opacity-0' : 'relative opacity-100'}`}>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* BOTTOM SECTION: USER PROFILE & LOGOUT */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
          <div className="flex flex-col gap-2">
            <div className={collapsed ? 'flex justify-center' : ''}>
              <ThemeToggle compact={collapsed} />
            </div>
            <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} p-2 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800`}>
              <div className="flex items-center gap-2.5 overflow-hidden">
                <ProfileAvatar email={userEmail} initial={initial} />
                <div className={`overflow-hidden transition-opacity duration-150 ease-out ${collapsed ? 'absolute opacity-0' : 'relative opacity-100'}`}>
                  <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-200 truncate capitalize">
                    {username}
                  </p>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                    {userEmail || 'Free Trader'}
                  </p>
                </div>
              </div>

              {/* Logout Trigger */}
              <button
                onClick={() => logout()}
                title="Log out"
                className={`p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-opacity duration-150 ease-out ${collapsed ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.75}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
