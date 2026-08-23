'use client';

import React, { useState } from 'react';
import { Employer, Pathway, TrustSignal } from '@/lib/types';
import { UI_STRINGS } from '@/lib/i18n';
import { SAMPLE_EMPLOYERS, WORK_PATHWAYS } from '@/lib/data';
import {
  ShieldCheck,
  MapPin,
  Clock,
  Banknote,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ChevronDown,
  ChevronUp,
  MessageSquarePlus,
  Building2,
} from 'lucide-react';

interface LocalEmployersScreenProps {
  selectedPathwayId: string;
  onSelectPathwayId: (id: string) => void;
  onSelectEmployerForOutreach: (employerName: string) => void;
}

export const LocalEmployersScreen: React.FC<LocalEmployersScreenProps> = ({
  selectedPathwayId,
  onSelectPathwayId,
  onSelectEmployerForOutreach,
}) => {
  const t = UI_STRINGS;
  const [expandedEmployerId, setExpandedEmployerId] = useState<string | null>(null);

  // Filter employers by selected pathway (or show all if none selected)
  const currentPathway: Pathway | undefined = WORK_PATHWAYS.find((p) => p.id === selectedPathwayId);

  // If selected pathway has employers, use them; otherwise show all sample employers sorted by trust score
  const filteredEmployers = SAMPLE_EMPLOYERS.filter((emp) =>
    selectedPathwayId ? emp.pathwayId === selectedPathwayId : true
  ).sort((a, b) => b.trustScore - a.trustScore);

  // Signal status icon helper
  const renderSignalIcon = (status: TrustSignal['status']) => {
    switch (status) {
      case 'tick':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />;
      case 'partial':
        return <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />;
      case 'cross':
        return <XCircle className="w-4 h-4 text-red-500 shrink-0" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-[#1F3864] text-white rounded-3xl p-6 sm:p-8 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-[#C9A227]/20 border border-[#C9A227]/40 text-[#C9A227] px-3 py-1 rounded-full text-xs font-bold mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Audited Local Directory — South London</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              {t.employersTitle.replace(
                '{pathway}',
                currentPathway ? currentPathway.title : 'All Pathways'
              )}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              {t.employersSubtitle}
            </p>
          </div>

          {/* Pathway Filter Switcher */}
          <div className="bg-[#172B4D] p-2 rounded-2xl border border-slate-700/70 shrink-0">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block px-2 mb-1">
              Filter Pathway:
            </label>
            <select
              value={selectedPathwayId}
              onChange={(e) => onSelectPathwayId(e.target.value)}
              className="bg-[#1F3864] text-white text-xs font-semibold px-3 py-2 rounded-xl border border-slate-600 focus:outline-none cursor-pointer w-full sm:w-56"
            >
              <option value="">All Sample Pathways</option>
              {WORK_PATHWAYS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Employers List */}
      <div className="space-y-6">
        {filteredEmployers.map((emp) => {
          const isExpanded = expandedEmployerId === emp.id;
          const isGreen = emp.trustBand === 'green';
          const isAmber = emp.trustBand === 'amber';

          return (
            <div
              key={emp.id}
              className="bg-white rounded-3xl border border-slate-200 shadow-md hover:shadow-lg transition-all overflow-hidden"
            >
              <div className="p-6 sm:p-8 space-y-5">
                {/* Employer Top Info & Trust Score Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{t.areaDistance.replace('{area}', emp.area).replace('{distance}', String(emp.distanceMiles))}</span>
                    </div>

                    <h2 className="text-xl font-bold text-[#1F3864]">
                      {emp.name}
                    </h2>
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {emp.about}
                    </p>
                  </div>

                  {/* Trust Score Badge */}
                  <div className="flex items-center sm:flex-col items-start sm:items-end shrink-0 gap-3 sm:gap-1">
                    <span className="text-xs font-semibold text-slate-500">{t.trustScoreLabel}</span>
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-14 h-14 rounded-2xl font-black text-xl flex flex-col items-center justify-center border shadow-sm ${
                          isGreen
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                            : isAmber
                            ? 'bg-amber-50 text-amber-700 border-amber-300'
                            : 'bg-red-50 text-red-700 border-red-300'
                        }`}
                      >
                        <span>{emp.trustScore}</span>
                        <span className="text-[9px] font-semibold uppercase -mt-1">/100</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Role Details Badges */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs">
                  <div className="flex items-center space-x-2">
                    <Building2 className="w-4 h-4 text-[#1F3864] shrink-0" />
                    <div>
                      <span className="text-slate-400 text-[10px] block">Role Type</span>
                      <span className="font-semibold text-slate-800">{emp.roleType}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-[#1F3864] shrink-0" />
                    <div>
                      <span className="text-slate-400 text-[10px] block">Shift & Hours</span>
                      <span className="font-semibold text-slate-800">{emp.hours}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Banknote className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="text-slate-400 text-[10px] block">Indicative Pay</span>
                      <span className="font-bold text-emerald-800">{emp.indicativePay}</span>
                    </div>
                  </div>
                </div>

                {/* Trust Audit Breakdown Toggle */}
                <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <button
                    onClick={() => setExpandedEmployerId(isExpanded ? null : emp.id)}
                    className="text-xs font-bold text-[#1F3864] hover:text-[#16294A] flex items-center justify-between sm:justify-start gap-1.5 transition-colors cursor-pointer bg-slate-100 hover:bg-slate-200 px-4 py-2.5 rounded-xl"
                  >
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#C9A227]" />
                      <span>{isExpanded ? t.hideTrustBreakdownBtn : t.viewTrustBreakdownBtn}</span>
                    </div>
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>

                  <button
                    onClick={() => onSelectEmployerForOutreach(emp.name)}
                    className="bg-[#1F3864] hover:bg-[#16294A] text-white px-5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
                  >
                    <MessageSquarePlus className="w-3.5 h-3.5 text-[#C9A227]" />
                    <span>{t.applyOutreachBtn}</span>
                  </button>
                </div>

                {/* Expandable 8-Signal Trust Breakdown */}
                {isExpanded && (
                  <div className="mt-4 p-5 bg-slate-50/80 rounded-2xl border border-slate-200 space-y-4 animate-in fade-in duration-200 text-xs">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <h4 className="font-extrabold text-[#1F3864] text-sm flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#C9A227]" />
                        <span>8-Signal Safety & Fairness Verification</span>
                      </h4>
                      <span className="text-[11px] text-slate-500">{emp.verifiedDate}</span>
                    </div>

                    {/* 8 Signals Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {emp.signals.map((sig) => (
                        <div
                          key={sig.id}
                          className="bg-white p-3 rounded-xl border border-slate-200/90 flex items-start space-x-3 shadow-2xs"
                        >
                          {renderSignalIcon(sig.status)}
                          <div>
                            <span className="font-bold text-[#1F3864] block">
                              {sig.name}
                            </span>
                            <p className="text-slate-600 mt-0.5 leading-snug">
                              {sig.description}
                            </p>
                            <span className="text-[10px] text-slate-400 mt-1 block font-medium">
                              Note: {sig.notes}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
