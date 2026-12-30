'use client';

import React, { useEffect, useState } from 'react';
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
  const isJournalSection = pathname.startsWith('/trades') || pathname.startsWith('/gallery');
  const [journalOpen, setJournalOpen] = useState(true);

  // Lock background scrolling and support Escape while the mobile drawer is open.
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);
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

  return (
    <>
      {/* ─── MOBILE TOP BAR ─── */}
      <header className="md:hidden sticky top-0 z-40 flex items-center justify-between px-4 h-16 bg-white/80 dark:bg-black/70 backdrop-blur-2xl border-b border-black/[0.06] dark:border-white/[0.08]">
        <Link href="/dashboard" className="flex items-center gap-2">
          <BrandLogo size="sm" className="rounded-xl" />
          <div>
            <span className="block text-sm font-bold leading-none tracking-tight text-zinc-950 dark:text-white">Ledgely</span>
            <span className="mt-1 block text-[9px] font-medium uppercase tracking-[0.16em] text-zinc-400">Trading journal</span>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="glass-button rounded-xl p-2"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          aria-controls="dashboard-sidebar"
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
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden animate-in fade-in duration-200"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* ─── SIDEBAR CONTAINER (DESKTOP + MOBILE DRAWER) ─── */}
      <aside
        id="dashboard-sidebar"
        className={`
          fixed md:sticky top-0 bottom-0 left-0 z-50
          w-64 ${collapsed ? 'md:w-[76px]' : 'md:w-64'} h-screen
          bg-white/88 dark:bg-[#09090b]/90 md:bg-white/72 md:dark:bg-[#09090b]/72 backdrop-blur-2xl
          border-r border-black/[0.06] dark:border-white/[0.08]
          shadow-[12px_0_38px_rgba(0,0,0,0.04)] dark:shadow-[12px_0_38px_rgba(0,0,0,0.38)]
          flex flex-col justify-between
          transition-[width,transform] duration-200 ease-out will-change-[width] overflow-visible
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* TOP SECTION: BRAND & NAVIGATION */}
        <div className="p-3.5 flex flex-col gap-5">
          {/* Logo & Brand Header */}
          <div className={`mx-1 flex h-12 items-center ${collapsed ? 'justify-center' : 'justify-between'} px-2`}>
            <Link href="/dashboard" className="flex items-center gap-2.5 group">
              <BrandLogo size="md" className="group-hover:scale-105 transition-transform" />
              <div className={`overflow-hidden transition-opacity duration-150 ease-out ${collapsed ? 'absolute opacity-0 pointer-events-none' : 'relative opacity-100'}`}>
                <span className="text-base font-bold tracking-tight text-zinc-950 dark:text-white block leading-none">
                  Ledgely
                </span>
                <span className="mt-1 block text-[9px] text-zinc-400 dark:text-zinc-500 font-semibold uppercase tracking-[0.16em]">
                  Trading journal
                </span>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              className="hidden md:flex absolute -right-3 top-10 w-6 h-6 items-center justify-center rounded-full border border-black/10 bg-white/90 text-zinc-500 shadow-sm backdrop-blur-xl transition hover:text-zinc-950 dark:border-white/15 dark:bg-zinc-900/90 dark:text-zinc-400 dark:hover:text-white"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <svg className={`w-3.5 h-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${collapsed ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* Mobile close button inside drawer */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg p-1.5 text-zinc-500 hover:bg-black/[0.05] hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/[0.08] dark:hover:text-white md:hidden"
              aria-label="Close navigation menu"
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
              className={`glass-sheen flex items-center justify-center gap-2 w-full py-3 px-3 rounded-xl bg-zinc-950 dark:bg-white hover:bg-zinc-800 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 font-semibold text-xs tracking-tight shadow-[0_10px_24px_rgba(0,0,0,0.12)] dark:shadow-[0_10px_24px_rgba(255,255,255,0.07)] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 ${collapsed ? 'md:px-0' : ''}`}
            >
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              <span className={`whitespace-nowrap transition-opacity duration-150 ease-out ${collapsed ? 'absolute opacity-0 pointer-events-none' : 'relative opacity-100'}`}>
                Log New Trade
              </span>
            </Link>
          </div>

          {/* Navigation Items */}
          <nav className="flex flex-col gap-1.5 px-1">
            <span className={`text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider px-3 mb-1 transition-opacity duration-150 ease-out ${collapsed ? 'absolute opacity-0 pointer-events-none' : 'relative opacity-100'}`}>
              Main Menu
            </span>
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));

              if (item.href === '/trades') {
                return (
                  <div key={item.href} className="relative group">
                    <div
                      className={`relative flex items-center overflow-hidden rounded-xl border transition-all ${
                        isJournalSection
                          ? 'border-black/[0.07] bg-zinc-950/[0.065] text-zinc-950 shadow-[0_8px_20px_rgba(0,0,0,0.04)] dark:border-white/[0.10] dark:bg-white/[0.075] dark:text-white'
                          : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.05]'
                      }`}
                    >
                      {isJournalSection && (
                        <span className="absolute bottom-2 left-0 top-2 w-[2px] rounded-r-full bg-zinc-950 dark:bg-white" />
                      )}
                      <Link
                        href={item.href}
                        onClick={handleLinkClick}
                        title={collapsed ? item.label : undefined}
                        aria-current={pathname === item.href ? 'page' : undefined}
                        className={`flex min-w-0 flex-1 items-center gap-3 px-3 py-3 text-xs font-medium ${collapsed ? 'justify-center' : ''}`}
                      >
                        <span className={`shrink-0 ${isJournalSection ? 'text-zinc-950 dark:text-white' : 'text-zinc-500 dark:text-zinc-400'}`}>
                          {item.icon}
                        </span>
                        <span className={`whitespace-nowrap transition-opacity duration-150 ease-out ${collapsed ? 'absolute opacity-0 pointer-events-none' : 'relative opacity-100 truncate'}`}>
                          {item.label}
                        </span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => setJournalOpen(!journalOpen)}
                        className={`mr-2 p-1 text-zinc-400 hover:text-zinc-950 dark:text-zinc-500 dark:hover:text-white ${collapsed ? 'hidden' : 'block'}`}
                        aria-label="Toggle Trading Journal submenu"
                        aria-expanded={journalOpen}
                        aria-controls="journal-submenu"
                      >
                        <svg className={`w-3.5 h-3.5 transition-transform ${journalOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                    </div>
                    {journalOpen && !collapsed && (
                      <div id="journal-submenu" className="animate-enter-up ml-7 mt-1 border-l border-black/10 dark:border-white/10 pl-3 space-y-1">
                        <Link
                          href="/trades"
                          onClick={handleLinkClick}
                          aria-current={pathname === '/trades' ? 'page' : undefined}
                          className={`block rounded-lg px-3 py-2 text-xs transition ${
                            pathname === '/trades'
                              ? 'bg-black/[0.05] font-medium text-zinc-950 dark:bg-white/[0.08] dark:text-white'
                              : 'text-zinc-500 dark:text-zinc-400 hover:bg-black/[0.04] dark:hover:bg-white/[0.05] hover:text-zinc-950 dark:hover:text-white'
                          }`}
                        >
                          All Trades
                        </Link>
                        <Link
                          href="/trades/new"
                          onClick={handleLinkClick}
                          aria-current={pathname === '/trades/new' ? 'page' : undefined}
                          className={`block rounded-lg px-3 py-2 text-xs transition ${
                            pathname === '/trades/new'
                              ? 'bg-black/[0.05] font-medium text-zinc-950 dark:bg-white/[0.08] dark:text-white'
                              : 'text-zinc-500 dark:text-zinc-400 hover:bg-black/[0.04] dark:hover:bg-white/[0.05] hover:text-zinc-950 dark:hover:text-white'
                          }`}
                        >
                          New Trade
                        </Link>
                        <Link
                          href="/gallery"
                          onClick={handleLinkClick}
                          aria-current={pathname.startsWith('/gallery') ? 'page' : undefined}
                          className={`block rounded-lg px-3 py-2 text-xs transition ${
                            pathname.startsWith('/gallery')
                              ? 'bg-black/[0.05] font-medium text-zinc-950 dark:bg-white/[0.08] dark:text-white'
                              : 'text-zinc-500 dark:text-zinc-400 hover:bg-black/[0.04] dark:hover:bg-white/[0.05] hover:text-zinc-950 dark:hover:text-white'
                          }`}
                        >
                          Trade Gallery
                        </Link>
                      </div>
                    )}
                    {collapsed && (
                      <div className="glass-surface animate-enter-scale absolute left-full top-0 z-50 ml-3 hidden w-40 rounded-xl p-2 group-hover:block">
                        <p className="px-2 py-1 text-xs font-semibold text-zinc-950 dark:text-white">{item.label}</p>
                        <Link href="/trades" className="mt-1 block rounded-lg px-2 py-1.5 text-xs text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.05] dark:hover:bg-white/[0.08] hover:text-zinc-950 dark:hover:text-white">All Trades</Link>
                        <Link href="/trades/new" className="block rounded-lg px-2 py-1.5 text-xs text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.05] dark:hover:bg-white/[0.08] hover:text-zinc-950 dark:hover:text-white">New Trade</Link>
                        <Link href="/gallery" className="block rounded-lg px-2 py-1.5 text-xs text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.05] dark:hover:bg-white/[0.08] hover:text-zinc-950 dark:hover:text-white">Trade Gallery</Link>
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
                  aria-current={isActive ? 'page' : undefined}
                  className={`
                    group relative flex items-center gap-3 px-3 py-3 rounded-xl border text-xs font-medium transition-all duration-200
                    ${collapsed ? 'justify-center' : ''}
                    ${
                      isActive
                        ? 'border-black/[0.07] bg-zinc-950/[0.065] text-zinc-950 font-semibold shadow-[0_8px_20px_rgba(0,0,0,0.04)] dark:border-white/[0.10] dark:bg-white/[0.075] dark:text-white'
                        : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.05]'
                    }
                  `}
                >
                  {isActive && <span className="absolute bottom-2 left-0 top-2 w-[2px] rounded-r-full bg-zinc-950 dark:bg-white" />}
                  <span className={`shrink-0 transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-zinc-950 dark:text-white' : 'text-zinc-500 dark:text-zinc-400'}`}>
                    {item.icon}
                  </span>
                  <span className={`whitespace-nowrap transition-opacity duration-150 ease-out ${collapsed ? 'absolute opacity-0 pointer-events-none' : 'relative opacity-100'}`}>
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* BOTTOM SECTION: USER PROFILE & LOGOUT */}
        <div className="p-3.5 border-t border-black/[0.06] dark:border-white/[0.07]">
          <div className="flex flex-col gap-2">
            <div className={collapsed ? 'flex justify-center' : ''}>
              <ThemeToggle compact={collapsed} />
            </div>
            <div className={`glass-surface-subtle flex items-center ${collapsed ? 'justify-center' : 'justify-between'} p-2.5 rounded-2xl border-black/[0.05] dark:border-white/[0.07]`}>
              <div className="flex items-center gap-2.5 overflow-hidden">
                <ProfileAvatar email={userEmail} initial={initial} />
                <div className={`overflow-hidden transition-opacity duration-150 ease-out ${collapsed ? 'absolute opacity-0 pointer-events-none' : 'relative opacity-100'}`}>
                  <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate capitalize">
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
                aria-label="Log out"
                className={`rounded-lg p-1.5 text-zinc-500 transition-opacity duration-150 ease-out hover:bg-rose-500/10 hover:text-rose-500 dark:text-zinc-400 ${collapsed ? 'pointer-events-none absolute opacity-0' : 'opacity-100'}`}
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
