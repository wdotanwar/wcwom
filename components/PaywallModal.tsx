'use client';

import React from 'react';
import { UI_STRINGS } from '@/lib/i18n';
import { ShieldCheck, Check, Sparkles, Lock, ArrowRight } from 'lucide-react';

interface PaywallModalProps {
  isOpen: boolean;
  onUnlock: () => void;
}

export const PaywallModal: React.FC<PaywallModalProps> = ({ isOpen, onUnlock }) => {
  const t = UI_STRINGS;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative overflow-hidden text-slate-900">
        {/* Decorative Top Accent Bar */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#1F3864] via-[#C9A227] to-[#1F3864]" />

        {/* Header Icon & Title */}
        <div className="text-center mb-6 pt-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#1F3864]/10 text-[#1F3864] mb-3">
            <Lock className="w-7 h-7 text-[#1F3864]" />
          </div>
          <span className="block text-xs uppercase tracking-wider font-bold text-[#C9A227] mb-1">
            {t.paywallBadge}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#1F3864]">
            {t.paywallTitle}
          </h2>
          <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto leading-relaxed">
            {t.paywallSubtitle}
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          {/* Plan 1: Single Report */}
          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 flex flex-col justify-between hover:border-slate-300 transition-all">
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase">{t.plan1Title}</div>
              <div className="text-2xl font-extrabold text-[#1F3864] mt-1">{t.plan1Price}</div>
              <p className="text-xs text-slate-600 mt-2 leading-snug">{t.plan1Desc}</p>
            </div>
            <ul className="mt-4 space-y-1.5 text-xs text-slate-700">
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Local Employer Trust Scores</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Commute Route Analysis</span>
              </li>
            </ul>
          </div>

          {/* Plan 2: Premium Pack (Highlighted) */}
          <div className="border-2 border-[#C9A227] rounded-xl p-4 bg-amber-50/50 flex flex-col justify-between relative shadow-sm">
            <span className="absolute -top-3 right-3 bg-[#C9A227] text-[#1F3864] text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {t.plan2Popular}
            </span>
            <div>
              <div className="text-xs font-semibold text-[#1F3864] uppercase">{t.plan2Title}</div>
              <div className="text-2xl font-extrabold text-[#1F3864] mt-1">{t.plan2Price}</div>
              <p className="text-xs text-slate-700 mt-2 leading-snug">{t.plan2Desc}</p>
            </div>
            <ul className="mt-4 space-y-1.5 text-xs text-slate-800">
              <li className="flex items-center gap-1.5 font-medium">
                <Sparkles className="w-3.5 h-3.5 text-[#C9A227] shrink-0" />
                <span>Unlimited Work Pathways</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>8-Signal Employer Audit</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>UK CV Tailoring & Outreach</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>7-Day Action Plan Checklist</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Demo Unlock Button */}
        <div className="space-y-3">
          <button
            onClick={onUnlock}
            className="w-full bg-[#1F3864] hover:bg-[#16294A] text-white py-3.5 px-6 rounded-xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all active:scale-[0.99] cursor-pointer"
          >
            <span>{t.paywallContinueBtn}</span>
            <ArrowRight className="w-4 h-4 text-[#C9A227]" />
          </button>
          
          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 text-center">
            <ShieldCheck className="w-3.5 h-3.5 text-[#1F3864]" />
            <span>{t.paywallNote}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
