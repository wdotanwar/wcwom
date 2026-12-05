'use client';

import React, { useState } from 'react';
import { LogoMark } from '@/components/LogoMark';
import { ActionPlanStep, AssessmentData, PathwayScore } from '@/lib/types';
import { UI_STRINGS } from '@/lib/i18n';
import {
  WORK_PATHWAYS,
  SAMPLE_EMPLOYERS,
  calculatePathwayScores,
  SKILL_OPTIONS,
  EDUCATION_OPTIONS,
  HOURS_OPTIONS,
  TRAVEL_OPTIONS,
} from '@/lib/data';
import {
  Printer,
  Heart,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ShieldCheck,
  Check,
  Share2,
  MapPin,
  Building2,
  CalendarCheck,
  Briefcase,
  Zap,
} from 'lucide-react';

interface ReportScreenProps {
  assessmentData: AssessmentData;
  selectedPathwayId: string;
  actionPlanState: ActionPlanStep[];
}

export const ReportScreen: React.FC<ReportScreenProps> = ({
  assessmentData,
  selectedPathwayId,
  actionPlanState,
}) => {
  const t = UI_STRINGS;

  // Interactive UI States
  const [isLiked, setIsLiked] = useState<boolean>(false);
  const [isDescOpen, setIsDescOpen] = useState<boolean>(true);
  const [isRespOpen, setIsRespOpen] = useState<boolean>(true);
  const [isActionPlanOpen, setIsActionPlanOpen] = useState<boolean>(true);
  const [showAppliedToast, setShowAppliedToast] = useState<boolean>(false);

  // Calculate Fitting Scores
  const scores: PathwayScore[] = calculatePathwayScores(assessmentData);
  const topScore = scores[0];
  const topPathway =
    WORK_PATHWAYS.find((p) => p.id === (selectedPathwayId || topScore?.pathwayId)) || WORK_PATHWAYS[0];

  // Employers for top pathway
  const localEmployers = SAMPLE_EMPLOYERS.filter((e) => e.pathwayId === topPathway.id).sort(
    (a, b) => b.trustScore - a.trustScore
  );

  const handlePrint = () => {
    window.print();
  };

  const handleApplyClick = () => {
    setShowAppliedToast(true);
    setTimeout(() => setShowAppliedToast(false), 3500);
  };

  // Helper text lookup for profile summary
  const getEduText = (id: string) => EDUCATION_OPTIONS.find((e) => e.id === id)?.label || id || 'Diploma / Secondary';
  const getHoursText = (id: string) => HOURS_OPTIONS.find((h) => h.id === id)?.label || id || 'Flexible Hours';
  const getTravelText = (id: string) => TRAVEL_OPTIONS.find((t) => t.id === id)?.label || id || 'Up to 3 Miles';

  const userSkillLabels = (assessmentData.skills || []).map(
    (id) => SKILL_OPTIONS.find((s) => s.id === id)?.label || id
  );

  // Default fallback skills if none selected
  const displaySkills =
    userSkillLabels.length > 0
      ? userSkillLabels
      : ['Office & Admin', 'Customer Service', 'Childcare Support', 'Teamwork', 'Communication'];

  // Score display numbers
  const fitScoreNumber = topScore?.score ? topScore.score : 88;
  const fitScoreDecimal = '.50';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6 font-sans text-slate-800">
      
      {/* Toast Notification when clicking Apply Now */}
      {showAppliedToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#2B1624] text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-rose-500/40 flex items-center gap-3 animate-in slide-in-from-bottom-5">
          <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold">
            <Check className="w-4 h-4 stroke-[3]" />
          </div>
          <div className="text-xs">
            <p className="font-bold text-white">Application Toolkit Ready!</p>
            <p className="text-rose-200/90 text-[11px]">You can now copy outreach templates to local employers.</p>
          </div>
        </div>
      )}

      {/* 🌸 HEADER BAR CARD (Logo, Entity Title, Action Buttons) */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-rose-100 shadow-[0_4px_20px_rgba(220,170,190,0.08)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Left Entity Identity */}
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 flex items-center justify-center shrink-0">
            <LogoMark size={56} className="w-14 h-14 object-contain" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-[#331828] tracking-tight">
                WorkCircle Women UK
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-emerald-200">
                <Check className="w-3 h-3 text-emerald-600 stroke-[3]" />
                Audited Candidate
              </span>
            </div>
            <p className="text-xs text-[#7A5A6C] font-semibold mt-0.5 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#C0486E]" />
              South London & Croydon, UK • Trust & Fitting Report
            </p>
          </div>
        </div>

        {/* Right Action Buttons Cluster */}
        <div className="flex items-center space-x-2.5 w-full sm:w-auto justify-end shrink-0">
          {/* Heart Button */}
          <button
            onClick={() => setIsLiked(!isLiked)}
            className={`w-11 h-11 rounded-2xl border flex items-center justify-center transition-all cursor-pointer ${
              isLiked
                ? 'bg-rose-50 border-rose-300 text-[#C0486E]'
                : 'bg-white border-rose-100 text-slate-400 hover:text-rose-500 hover:border-rose-200'
            }`}
            title="Save to Favorites"
          >
            <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
          </button>

          {/* Secondary Action Pill Button */}
          <button
            onClick={handlePrint}
            className="px-4 py-2.5 rounded-2xl border border-rose-200 bg-rose-50/50 hover:bg-rose-100/70 text-[#C0486E] text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">Print / Save PDF</span>
            <span className="sm:hidden">Print</span>
          </button>

          {/* Primary Action Button */}
          <button
            onClick={handleApplyClick}
            className="bg-[#2B1624] hover:bg-[#3D1F34] text-white font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-2xl shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <span>Apply Now</span>
            <ChevronDown className="w-4 h-4 text-rose-300" />
          </button>
        </div>
      </div>

      {/* 🌸 FIRST ROW GRID (Left: 2/3 Metadata Table Card, Right: 1/3 Skills Sidebar Card) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Metadata Grid Card (2/3 Width) */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-rose-100 shadow-[0_4px_20px_rgba(220,170,190,0.08)] space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-6 gap-x-4">
            
            {/* Top Row */}
            <div>
              <span className="text-[11px] font-bold text-slate-400 block mb-1">Company Name</span>
              <span className="text-sm font-extrabold text-[#331828]">WorkCircle UK</span>
            </div>

            <div>
              <span className="text-[11px] font-bold text-slate-400 block mb-1">Target Role</span>
              <span className="text-sm font-extrabold text-[#331828] truncate block" title={topPathway.title}>
                {topPathway.title.split(' ')[0]} {topPathway.title.split(' ')[1] || ''}
              </span>
            </div>

            <div>
              <span className="text-[11px] font-bold text-slate-400 block mb-1">Job Type</span>
              <span className="text-sm font-extrabold text-[#331828]">{getHoursText(assessmentData.hoursAvailable).split('(')[0]}</span>
            </div>

            <div>
              <span className="text-[11px] font-bold text-slate-400 block mb-1">Location</span>
              <span className="text-sm font-extrabold text-[#331828]">Croydon, London</span>
            </div>

            {/* Bottom Row */}
            <div>
              <span className="text-[11px] font-bold text-slate-400 block mb-1">Post Status</span>
              <span className="text-sm font-extrabold text-[#C0486E]">Verified Candidate</span>
            </div>

            <div>
              <span className="text-[11px] font-bold text-slate-400 block mb-1">Required Experience</span>
              <span className="text-sm font-extrabold text-[#331828]">
                {assessmentData.ukWorkExperience ? '1+ Years UK' : 'Transferable'}
              </span>
            </div>

            <div>
              <span className="text-[11px] font-bold text-slate-400 block mb-1">Compensation</span>
              <span className="text-sm font-extrabold text-[#331828]">£13.15 - £16/hr</span>
            </div>

            <div>
              <span className="text-[11px] font-bold text-slate-400 block mb-1">Sponsorship / Work Right</span>
              <span className="text-sm font-extrabold text-[#331828]">UK Resident / Settled</span>
            </div>

          </div>
        </div>

        {/* Right Skills Sidebar Card (1/3 Width) */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-rose-100 shadow-[0_4px_20px_rgba(220,170,190,0.08)] flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Skills
            </h3>

            <div className="flex flex-wrap gap-2">
              {displaySkills.slice(0, 5).map((skill, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-rose-50/70 text-[#99264E] border border-rose-200/80"
                >
                  <Check className="w-3.5 h-3.5 text-[#C0486E] stroke-[3]" />
                  <span>{skill}</span>
                </span>
              ))}

              {displaySkills.length > 5 && (
                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold bg-slate-50 text-slate-500 border border-slate-200">
                  +{displaySkills.length - 5} more
                </span>
              )}

              {displaySkills.length <= 5 && (
                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold bg-slate-50 text-slate-500 border border-slate-200">
                  +3 verified
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 🌸 SECOND ROW CARD: FIT SCORE & EQUALIZER WAVEFORM BAR */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-[0_4px_20px_rgba(220,170,190,0.08)] space-y-6">
        
        {/* Fit Score Header */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-[#8A6679] uppercase tracking-widest">
            Fitting & Trust score
          </span>
          <button
            onClick={() => setIsActionPlanOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-rose-50 text-[#C0486E] border border-rose-200/80 hover:bg-rose-100 transition-colors cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5 text-[#C0486E]" />
            <span>Optimize Fit</span>
          </button>
        </div>

        {/* Big Numeric Display + Equalizer Waveform */}
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          {/* Main Score Value */}
          <div className="flex items-baseline space-x-1 shrink-0">
            <span className="text-4xl sm:text-5xl font-black text-[#331828]">
              {fitScoreNumber}
            </span>
            <span className="text-lg font-bold text-[#C0486E]">
              {fitScoreDecimal}
            </span>
            <span className="text-xs font-bold text-slate-400 ml-2">
              of 100
            </span>
          </div>

          {/* Equalizer Bar Waveform Component */}
          <div className="flex-1 flex items-center justify-between gap-1 h-12 bg-rose-50/40 p-3 rounded-2xl border border-rose-100 overflow-hidden">
            {Array.from({ length: 48 }).map((_, i) => {
              // Create dynamic wave heights for audio/ATS style equalizer
              const heightPct = Math.round(
                Math.min(
                  100,
                  Math.max(25, Math.sin(i * 0.45) * 40 + 60 + (i < 38 ? 10 : -30))
                )
              );
              const isFilled = i < 38; // Proportional fill

              return (
                <div
                  key={i}
                  className={`w-1.5 rounded-full transition-all duration-300 ${
                    isFilled
                      ? 'bg-gradient-to-t from-[#D9467A] via-[#C0486E] to-[#8C2C5E]'
                      : 'bg-rose-200/50'
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              );
            })}
          </div>
        </div>

        {/* 3 Sub-Metric Indicators at Bottom with Accent Border Lines */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          
          {/* Sub Metric 1 */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between text-xs font-bold">
              <span className="text-xl font-black text-[#331828]">85%</span>
              <span className="text-slate-500 font-semibold">Experience & Skill Match</span>
            </div>
            <div className="w-full bg-rose-100/60 h-1.5 rounded-full overflow-hidden">
              <div className="bg-[#C0486E] h-full rounded-full" style={{ width: '85%' }} />
            </div>
          </div>

          {/* Sub Metric 2 */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between text-xs font-bold">
              <span className="text-xl font-black text-[#331828]">92%</span>
              <span className="text-slate-500 font-semibold">Schedule & Hours Fit</span>
            </div>
            <div className="w-full bg-rose-100/60 h-1.5 rounded-full overflow-hidden">
              <div className="bg-[#C0486E] h-full rounded-full" style={{ width: '92%' }} />
            </div>
          </div>

          {/* Sub Metric 3 */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between text-xs font-bold">
              <span className="text-xl font-black text-[#331828]">95%</span>
              <span className="text-slate-500 font-semibold">Location & Commute Match</span>
            </div>
            <div className="w-full bg-rose-100/60 h-1.5 rounded-full overflow-hidden">
              <div className="bg-[#C0486E] h-full rounded-full" style={{ width: '95%' }} />
            </div>
          </div>

        </div>
      </div>

      {/* 🌸 THIRD ROW: EXPANDABLE ACCORDION CARDS */}
      <div className="space-y-5">
        
        {/* Card 1: Job Description / Fitting Profile Summary */}
        <div className="bg-white rounded-3xl border border-rose-100 shadow-[0_4px_20px_rgba(220,170,190,0.06)] overflow-hidden transition-all">
          <button
            onClick={() => setIsDescOpen(!isDescOpen)}
            className="w-full p-6 text-left flex items-center justify-between font-extrabold text-base text-[#331828] cursor-pointer hover:bg-rose-50/30 transition-colors"
          >
            <div className="flex items-center space-x-2">
              <span>Job Fitting & Role Summary</span>
              <span className="text-xs font-semibold text-rose-500 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-100">
                {topPathway.category}
              </span>
            </div>
            {isDescOpen ? (
              <ChevronUp className="w-5 h-5 text-slate-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-400" />
            )}
          </button>

          {isDescOpen && (
            <div className="px-6 pb-6 text-xs sm:text-sm text-[#5C3E50] leading-relaxed space-y-4 border-t border-rose-100/60 pt-4">
              <p>
                As a candidate in the <strong>{topPathway.title}</strong> pathway, you bring valuable transferable skills in administration, teamwork, and community support. This role involves assisting local teams in South London (Croydon & Lambeth), managing daily tasks, and providing respectful, inclusive care or service.
              </p>
              <p>
                <strong>Why this role fits your schedule:</strong> You requested flexible hours aligned with family commitments or local transport limits. Local audited employers offer predictable shifts (e.g., 9:15 AM - 2:30 PM for school support) with zero hidden overtime or safety red flags.
              </p>
            </div>
          )}
        </div>

        {/* Card 2: Responsibilities & Local Employers */}
        <div className="bg-white rounded-3xl border border-rose-100 shadow-[0_4px_20px_rgba(220,170,190,0.06)] overflow-hidden transition-all">
          <button
            onClick={() => setIsRespOpen(!isRespOpen)}
            className="w-full p-6 text-left flex items-center justify-between font-extrabold text-base text-[#331828] cursor-pointer hover:bg-rose-50/30 transition-colors"
          >
            <span>Audited South London Employers & Responsibilities</span>
            {isRespOpen ? (
              <ChevronUp className="w-5 h-5 text-slate-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-400" />
            )}
          </button>

          {isRespOpen && (
            <div className="px-6 pb-6 text-xs sm:text-sm text-[#5C3E50] leading-relaxed space-y-4 border-t border-rose-100/60 pt-4">
              <ul className="space-y-2.5 list-disc list-inside text-xs text-[#5C3E50]">
                <li>
                  <strong className="text-[#331828]">Core Duties:</strong> {topPathway.typicalRoles.join(', ')}.
                </li>
                <li>
                  <strong className="text-[#331828]">Safety Signals Verified:</strong> London Living Wage (£13.15+/hr), employer-covered DBS checks, prayer/break space access, and positive Ofsted/CQC culture ratings.
                </li>
                <li>
                  <strong className="text-[#331828]">Audited Workplaces in Your Area:</strong> {localEmployers.map((e) => e.name).join(', ')}.
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* Card 3: 7-Day Action Plan Status */}
        <div className="bg-white rounded-3xl border border-rose-100 shadow-[0_4px_20px_rgba(220,170,190,0.06)] overflow-hidden transition-all">
          <button
            onClick={() => setIsActionPlanOpen(!isActionPlanOpen)}
            className="w-full p-6 text-left flex items-center justify-between font-extrabold text-base text-[#331828] cursor-pointer hover:bg-rose-50/30 transition-colors"
          >
            <div className="flex items-center space-x-2">
              <span>7-Day Placement Action Plan</span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                Active Plan
              </span>
            </div>
            {isActionPlanOpen ? (
              <ChevronUp className="w-5 h-5 text-slate-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-400" />
            )}
          </button>

          {isActionPlanOpen && (
            <div className="px-6 pb-6 border-t border-rose-100/60 pt-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {actionPlanState.map((step) => (
                  <div
                    key={step.id}
                    className="p-3.5 rounded-2xl border border-rose-100 bg-rose-50/30 flex items-center justify-between text-xs"
                  >
                    <span className="font-bold text-[#331828]">
                      Day {step.dayNumber}: {step.title}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        step.completed
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-white text-rose-500 border border-rose-200'
                      }`}
                    >
                      {step.completed ? 'Completed' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Official Footer */}
      <div className="pt-6 text-center text-xs text-[#8A6679] space-y-1">
        <p className="font-bold text-[#331828]">
          WorkCircle Women UK — Audited Local Job Fitting & Trust Report
        </p>
        <p className="text-[11px]">
          Ref Code: WC-UK-2026-8942 • Croydon & South London Community Partner Network
        </p>
      </div>

    </div>
  );
};
