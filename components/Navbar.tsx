'use client';

import React from 'react';
import { LogoMark } from '@/components/LogoMark';
import { UI_STRINGS } from '@/lib/i18n';
import { ShieldCheck, RefreshCw, CheckCircle2, Sparkles, ArrowRight } from 'lucide-react';

interface NavbarProps {
  currentScreen: 'welcome' | 'assessment' | 'pathways' | 'employers' | 'support' | 'report';
  setCurrentScreen: (screen: 'welcome' | 'assessment' | 'pathways' | 'employers' | 'support' | 'report') => void;
  isUnlocked: boolean;
  hasAssessment: boolean;
  onResetAssessment: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentScreen,
  setCurrentScreen,
  isUnlocked,
  hasAssessment,
  onResetAssessment,
}) => {
  const t = UI_STRINGS;
  const isLandingPage = currentScreen === 'welcome';

  // Section links specifically for Landing Page
  const landingNavLinks = [
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Work Pathways', href: '#pathways-preview' },
    { label: 'Safety Audit', href: '#safety-audit' },
    { label: 'FAQs', href: '#faq' },
  ];

  // Core App Navigation Steps (Visible inside the app flow)
  const appNavLinks = [
    { id: 'assessment', label: '1. Fitting Check' },
    { id: 'pathways', label: '2. Pathways' },
    { id: 'employers', label: '3. Local Employers' },
    { id: 'support', label: '4. CV Toolkit' },
    { id: 'report', label: '5. Trust Report' },
  ];

  const handleLandingScroll = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    if (!isLandingPage) {
      setCurrentScreen('welcome');
      setTimeout(() => {
        const el = document.querySelector(href);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const el = document.querySelector(href);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-[#FFFDFE]/90 backdrop-blur-md border-b border-rose-100/70 shadow-2xs transition-all">
      {/* Top Feminine Micro Notification Bar */}
      <div className="bg-gradient-to-r from-[#4A1E35] via-[#632042] to-[#8C2C5E] px-4 py-1.5 text-[11px] text-rose-100 flex items-center justify-between gap-2">
        <div className="flex items-center space-x-2 max-w-6xl mx-auto w-full justify-between">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-rose-200 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-pink-300" />
              WorkCircle Women UK
            </span>
            <span className="hidden sm:inline text-rose-400">•</span>
            <span className="hidden sm:inline text-rose-100">South London & Croydon Audited Job Fitting</span>
          </div>

          <div className="flex items-center space-x-3">
            {isUnlocked && (
              <span className="hidden md:inline-flex items-center gap-1 bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full text-[10px] font-bold border border-emerald-500/30">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                {t.demoUnlockedBadge}
              </span>
            )}

            {hasAssessment && (
              <button
                onClick={onResetAssessment}
                className="flex items-center gap-1 text-rose-200 hover:text-white text-[11px] px-2 py-0.5 rounded transition-colors cursor-pointer"
                title={t.restartAssessment}
              >
                <RefreshCw className="w-3 h-3" />
                <span className="hidden sm:inline">Reset Assessment</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Navbar Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <button
          onClick={() => setCurrentScreen('welcome')}
          className="flex items-center space-x-3 text-left focus:outline-none group cursor-pointer shrink-0"
        >
          <div className="w-10 h-10 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
            <LogoMark size={40} className="w-10 h-10 object-contain" />
          </div>
          <div>
            <h1 className="font-black text-base sm:text-lg tracking-tight text-[#331828] leading-none">
              WorkCircle <span className="text-[#C0486E]">Women</span>
            </h1>
            <p className="text-[11px] text-rose-500/80 font-medium mt-0.5 hidden sm:block">
              Calm Job Fitting & Safety Directory
            </p>
          </div>
        </button>

        {/* Dynamic Navigation Options */}
        {isLandingPage ? (
          /* LANDING PAGE NAVIGATION (Only section links, clean & focused) */
          <nav className="hidden md:flex items-center space-x-1 bg-rose-50/70 p-1 rounded-full border border-rose-100">
            {landingNavLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleLandingScroll(e, link.href)}
                className="px-4 py-1.5 rounded-full text-xs font-semibold text-[#4A263B] hover:text-[#C0486E] hover:bg-white transition-all cursor-pointer"
              >
                {link.label}
              </a>
            ))}
          </nav>
        ) : (
          /* CORE APP NAVIGATION (Visible when inside assessment or app pages) */
          <div className="hidden md:flex items-center space-x-2">
            <nav className="flex items-center space-x-1 bg-white p-1 rounded-full border border-rose-100 shadow-2xs">
              {appNavLinks.map((link) => {
                const isActive = currentScreen === link.id;
                return (
                  <button
                    key={link.id}
                    onClick={() => setCurrentScreen(link.id as any)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#C0486E] text-white shadow-xs'
                        : 'text-slate-600 hover:text-[#C0486E] hover:bg-rose-50/50'
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </nav>
          </div>
        )}

        {/* Primary CTA: Free Assessment Button (Only on Landing Page to prevent repetition) */}
        {isLandingPage && (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentScreen('assessment')}
              className="bg-gradient-to-r from-[#D9467A] via-[#C0486E] to-[#99264E] hover:from-[#C8386D] hover:to-[#831F42] text-white font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-full shadow-md shadow-rose-400/25 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-rose-200" />
              <span>Free Assessment</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Mobile Nav Links Row */}
      <div className="md:hidden bg-rose-50/70 px-3 py-2 border-t border-rose-100 overflow-x-auto no-scrollbar">
        <div className="flex items-center space-x-2 min-w-max">
          {isLandingPage ? (
            <>
              {landingNavLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => handleLandingScroll(e, link.href)}
                  className="px-3.5 py-1 rounded-full text-xs font-semibold text-[#4A263B] bg-white border border-rose-100"
                >
                  {link.label}
                </a>
              ))}
            </>
          ) : (
            <>
              {appNavLinks.map((link) => {
                const isActive = currentScreen === link.id;
                return (
                  <button
                    key={link.id}
                    onClick={() => setCurrentScreen(link.id as any)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-[#C0486E] text-white shadow-xs'
                        : 'text-slate-600 bg-white border border-rose-100'
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </>
          )}
        </div>
      </div>
    </header>
  );
};
