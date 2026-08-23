'use client';

import React, { useState } from 'react';
import { AssessmentData, PathwayScore } from '@/lib/types';
import { UI_STRINGS } from '@/lib/i18n';
import { WORK_PATHWAYS, calculatePathwayScores } from '@/lib/data';
import {
  GraduationCap,
  Stethoscope,
  HeartHandshake,
  Building2,
  ShoppingBag,
  Users,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Sparkles,
  Info,
  CheckCircle2,
} from 'lucide-react';

interface PathwayResultsScreenProps {
  assessmentData: AssessmentData;
  onSelectPathway: (pathwayId: string) => void;
}

export const PathwayResultsScreen: React.FC<PathwayResultsScreenProps> = ({
  assessmentData,
  onSelectPathway,
}) => {
  const t = UI_STRINGS;
  const scores: PathwayScore[] = calculatePathwayScores(assessmentData);
  const [expandedBreakdown, setExpandedBreakdown] = useState<string | null>(null);
  const [showAllPathways, setShowAllPathways] = useState<boolean>(false);

  // Map icon name to Lucide component
  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'GraduationCap':
        return <GraduationCap className="w-6 h-6 text-[#1F3864]" />;
      case 'Stethoscope':
        return <Stethoscope className="w-6 h-6 text-[#1F3864]" />;
      case 'HeartHandshake':
        return <HeartHandshake className="w-6 h-6 text-emerald-600" />;
      case 'Building2':
        return <Building2 className="w-6 h-6 text-[#1F3864]" />;
      case 'ShoppingBag':
        return <ShoppingBag className="w-6 h-6 text-amber-600" />;
      case 'Users':
        return <Users className="w-6 h-6 text-[#1F3864]" />;
      default:
        return <Sparkles className="w-6 h-6 text-[#1F3864]" />;
    }
  };

  const displayedScores = showAllPathways ? scores : scores.slice(0, 3);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-3">
        <div className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-bold">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Assessment Completed — Free Tier Results</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F3864]">
          {t.resultsTitle}
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
          {t.resultsSubtitle}
        </p>
      </div>

      {/* Top Pathway Cards List */}
      <div className="space-y-6">
        {displayedScores.map((scoreObj, idx) => {
          const pathway = WORK_PATHWAYS.find((p) => p.id === scoreObj.pathwayId);
          if (!pathway) return null;

          const isExpanded = expandedBreakdown === pathway.id;
          const isTopMatch = idx === 0;

          // Color band logic
          const isHigh = scoreObj.score >= 80;

          return (
            <div
              key={pathway.id}
              className={`bg-white rounded-3xl border transition-all shadow-md hover:shadow-lg relative overflow-hidden ${
                isTopMatch
                  ? 'border-2 border-[#C9A227] ring-4 ring-[#C9A227]/10'
                  : 'border-slate-200'
              }`}
            >
              {/* Top Banner Tag for Top Match */}
              {isTopMatch && (
                <div className="bg-[#C9A227] text-[#1F3864] text-xs font-extrabold px-4 py-1 text-center uppercase tracking-wider">
                  ⭐ Top Matched Pathway for You
                </div>
              )}

              <div className="p-6 sm:p-8 space-y-6">
                {/* Title & Score Bar Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center shrink-0 border border-slate-200">
                      {renderIcon(pathway.iconName)}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        {pathway.category}
                      </span>
                      <h2 className="text-xl font-bold text-[#1F3864] leading-tight">
                        {pathway.title}
                      </h2>
                    </div>
                  </div>

                  {/* Score Pill & Badge */}
                  <div className="flex flex-col items-start sm:items-end shrink-0">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-black text-[#1F3864]">
                        {scoreObj.score}
                        <span className="text-xs text-slate-500 font-normal">/100</span>
                      </span>
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full ${
                          isHigh
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-blue-100 text-blue-800 border border-blue-300'
                        }`}
                      >
                        {scoreObj.label}
                      </span>
                    </div>

                    {/* Suitability Score Bar */}
                    <div className="w-36 bg-slate-100 h-2 rounded-full overflow-hidden mt-2">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isHigh ? 'bg-emerald-500' : 'bg-blue-600'
                        }`}
                        style={{ width: `${scoreObj.score}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Plain English "Why this fits you" Callout */}
                <div className="bg-amber-50/70 border border-amber-200/70 rounded-2xl p-4 text-xs sm:text-sm text-slate-800 flex items-start space-x-3">
                  <Sparkles className="w-5 h-5 text-[#C9A227] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[#1F3864] block mb-0.5">
                      {t.whyFitsLabel}:
                    </span>
                    <p className="leading-relaxed">
                      {scoreObj.whyFits}
                    </p>
                  </div>
                </div>

                {/* Role Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100 text-xs">
                  {/* Typical Roles */}
                  <div className="space-y-1">
                    <span className="text-slate-500 font-semibold block">{t.typicalRolesLabel}</span>
                    <div className="flex flex-wrap gap-1">
                      {pathway.typicalRoles.map((role, i) => (
                        <span
                          key={i}
                          className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-medium"
                        >
                          {role}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Indicative Pay */}
                  <div className="space-y-1">
                    <span className="text-slate-500 font-semibold block">{t.salaryLabel}</span>
                    <p className="font-bold text-[#1F3864]">
                      {pathway.salaryRange}
                    </p>
                  </div>

                  {/* Local Employers Count */}
                  <div className="space-y-1">
                    <span className="text-slate-500 font-semibold block">{t.employersAvailableLabel}</span>
                    <p className="font-bold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{pathway.employerCount} Verified Local Employers</span>
                    </p>
                  </div>
                </div>

                {/* Transparent Calculation Toggle */}
                <div className="pt-2 border-t border-slate-100">
                  <button
                    onClick={() => setExpandedBreakdown(isExpanded ? null : pathway.id)}
                    className="text-xs font-semibold text-slate-600 hover:text-[#1F3864] flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Info className="w-3.5 h-3.5 text-[#C9A227]" />
                    <span>{t.scoreBreakdownLabel}</span>
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  {/* Expanded Transparent Score Breakdown Box */}
                  {isExpanded && (
                    <div className="mt-3 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-3 animate-in fade-in duration-200">
                      <h4 className="font-bold text-[#1F3864] border-b border-slate-200 pb-2">
                        {t.scoreRuleTitle}
                      </h4>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
                        <div className="bg-white p-2 rounded-xl border border-slate-200">
                          <span className="block text-slate-500 text-[10px]">Skills Match</span>
                          <span className="font-bold text-[#1F3864] text-sm">{scoreObj.breakdown.skillsMatch}/35</span>
                        </div>
                        <div className="bg-white p-2 rounded-xl border border-slate-200">
                          <span className="block text-slate-500 text-[10px]">Education Fit</span>
                          <span className="font-bold text-[#1F3864] text-sm">{scoreObj.breakdown.educationMatch}/20</span>
                        </div>
                        <div className="bg-white p-2 rounded-xl border border-slate-200">
                          <span className="block text-slate-500 text-[10px]">Hours Fit</span>
                          <span className="font-bold text-[#1F3864] text-sm">{scoreObj.breakdown.hoursMatch}/20</span>
                        </div>
                        <div className="bg-white p-2 rounded-xl border border-slate-200">
                          <span className="block text-slate-500 text-[10px]">Commute Fit</span>
                          <span className="font-bold text-[#1F3864] text-sm">{scoreObj.breakdown.travelMatch}/15</span>
                        </div>
                        <div className="bg-[#1F3864]/5 p-2 rounded-xl border border-slate-200 col-span-2 sm:col-span-1">
                          <span className="block text-slate-500 text-[10px]">Confidence</span>
                          <span className="font-bold text-[#1F3864] text-sm">+{scoreObj.breakdown.confidenceBonus}/10</span>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500 italic">
                        Rules: Transparent weighted sum of your input preferences without artificial bias.
                      </p>
                    </div>
                  )}
                </div>

                {/* Primary Action Button */}
                <div className="pt-2">
                  <button
                    onClick={() => onSelectPathway(pathway.id)}
                    className="w-full bg-[#1F3864] hover:bg-[#16294A] text-white py-3.5 px-6 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all active:scale-[0.99] cursor-pointer"
                  >
                    <span>{t.seeEmployersBtn}</span>
                    <ArrowRight className="w-4 h-4 text-[#C9A227]" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Show All Pathways Toggle */}
      {scores.length > 3 && (
        <div className="text-center pt-2">
          <button
            onClick={() => setShowAllPathways(!showAllPathways)}
            className="inline-flex items-center gap-2 bg-white border border-slate-300 hover:border-slate-400 text-slate-700 font-bold px-6 py-3 rounded-xl text-xs transition-colors cursor-pointer shadow-sm"
          >
            <span>{showAllPathways ? 'Show Top 3 Pathways Only' : `Show All ${scores.length} Work Pathways`}</span>
            {showAllPathways ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      )}
    </div>
  );
};
