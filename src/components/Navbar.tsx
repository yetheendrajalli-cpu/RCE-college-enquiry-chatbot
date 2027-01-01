import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { CollegeLogo } from './CollegeLogo';
import { UI_COPY } from '../lib/i18n';
import type { SupportedLanguage } from '../types/college';

export type AppRoute = 'home' | 'chat' | 'directory' | 'faq' | 'admin';

interface NavbarProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  language: SupportedLanguage;
}

export function Navbar({ activeRoute, onNavigate, language }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = UI_COPY[language].nav;

  const navItems: Array<{ route: AppRoute; label: string }> = [
    { route: 'home', label: t.home },
    { route: 'chat', label: t.chat },
    { route: 'directory', label: t.directory },
    { route: 'faq', label: t.faq },
    { route: 'admin', label: t.admin },
  ];

  const handleSelect = (route: AppRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Official Logo + single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 cursor-pointer group"
          aria-label="Go to Ramachandra College of Engineering homepage"
        >
          <CollegeLogo size="sm" />
          <span className="font-[Outfit] text-lg font-bold tracking-tight text-[#0B2240] group-hover:text-[#1D4475] transition-colors whitespace-nowrap shrink-0">
            {t.home === 'Home' ? 'Ramachandra College' : 'రామచంద్ర కళాశాల'}
          </span>
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          aria-label="Primary Navigation"
        >
          {navItems.map((item) => {
            const active = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleSelect(item.route)}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active ? 'text-[#0B2240] font-semibold' : 'text-slate-600 hover:text-[#0B2240]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-[#C97A16]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('chat')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#0B2240] hover:bg-[#133159] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            {t.startChatting}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1 shadow-lg">
          {navItems.map((item) => {
            const active = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleSelect(item.route)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B2240]/6 text-[#0B2240] font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleSelect('chat')}
            className="w-full mt-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B2240] hover:bg-[#133159] rounded-lg transition-colors cursor-pointer"
          >
            {t.startChatting}
          </button>
        </div>
      )}
    </header>
  );
}
