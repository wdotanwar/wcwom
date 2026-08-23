'use client';

import React, { useState } from 'react';
import { ActionPlanStep, Pathway } from '@/lib/types';
import { UI_STRINGS } from '@/lib/i18n';
import { UK_CV_TIPS, WORK_PATHWAYS } from '@/lib/data';
import {
  FileText,
  Send,
  CalendarCheck,
  Copy,
  Check,
  Sparkles,
  Edit3,
  Award,
  Clock,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ApplicationSupportScreenProps {
  selectedPathwayId: string;
  selectedEmployerName: string;
  actionPlanState: ActionPlanStep[];
  onToggleActionStep: (stepId: string) => void;
}

export const ApplicationSupportScreen: React.FC<ApplicationSupportScreenProps> = ({
  selectedPathwayId,
  selectedEmployerName,
  actionPlanState,
  onToggleActionStep,
}) => {
  const t = UI_STRINGS;
  const [activeTab, setActiveTab] = useState<'tips' | 'outreach' | 'actionPlan'>('tips');
  const [copiedToast, setCopiedToast] = useState(false);

  // Selected pathway details
  const pathway: Pathway | undefined = WORK_PATHWAYS.find((p) => p.id === selectedPathwayId) || WORK_PATHWAYS[0];
  const pathwayTitle = pathway.title;
  const employerName = selectedEmployerName || 'Thornton Heath Primary Federation';

  // Outreach message template state
  const defaultMessage = `Dear Hiring Team at ${employerName},\n\nMy name is [Your Name] and I am a local resident in South London (Croydon). I am writing to express my enthusiastic interest in your ${pathwayTitle} roles.\n\nI offer strong organizational skills, high reliability, and a welcoming attitude. I am looking for a trusted local workplace where I can contribute and learn.\n\nI have attached my tailored UK CV for your review and would welcome the opportunity for a brief 10-minute introductory chat.\n\nWarm regards,\n[Your Name]\n[Your Phone Number]\n[Your Email Address]`;

  const [customMessage, setCustomMessage] = useState<string>(defaultMessage);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(customMessage);
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 3000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handleStepClick = (id: string) => {
    onToggleActionStep(id);

    // Check if toggling completes all items
    const updated = actionPlanState.map((step) =>
      step.id === id ? { ...step, completed: !step.completed } : step
    );
    const allDone = updated.every((s) => s.completed);

    if (allDone) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  };

  const completedCount = actionPlanState.filter((s) => s.completed).length;
  const progressPercent = Math.round((completedCount / actionPlanState.length) * 100);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-3">
        <div className="inline-flex items-center gap-1.5 bg-[#C9A227]/20 text-[#1F3864] px-3 py-1 rounded-full text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5 text-[#C9A227]" />
          <span>Premium Application Toolkit</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F3864]">
          {t.supportTitle}
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
          {t.supportSubtitle}
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex bg-slate-200/80 p-1.5 rounded-2xl gap-1">
        <button
          onClick={() => setActiveTab('tips')}
          className={`flex-1 py-3 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'tips'
              ? 'bg-[#1F3864] text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-300/50'
          }`}
        >
          <FileText className="w-4 h-4 text-[#C9A227]" />
          <span>{t.cvTipsTab}</span>
        </button>

        <button
          onClick={() => setActiveTab('outreach')}
          className={`flex-1 py-3 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'outreach'
              ? 'bg-[#1F3864] text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-300/50'
          }`}
        >
          <Send className="w-4 h-4 text-[#C9A227]" />
          <span>{t.messageTemplateTab}</span>
        </button>

        <button
          onClick={() => setActiveTab('actionPlan')}
          className={`flex-1 py-3 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'actionPlan'
              ? 'bg-[#1F3864] text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-300/50'
          }`}
        >
          <CalendarCheck className="w-4 h-4 text-[#C9A227]" />
          <span>{t.actionPlanTab}</span>
          {completedCount > 0 && (
            <span className="bg-emerald-500 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
              {completedCount}/{actionPlanState.length}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: UK CV TIPS PANEL */}
      {activeTab === 'tips' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {UK_CV_TIPS.map((tip) => (
              <div
                key={tip.id}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3 hover:border-slate-300 transition-all flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C9A227] bg-amber-50 px-2.5 py-0.5 rounded-md border border-amber-200/60 inline-block mb-2">
                    {tip.category}
                  </span>
                  <h3 className="font-bold text-[#1F3864] text-base leading-tight">
                    {tip.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {tip.content}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 bg-slate-50 p-3 rounded-xl flex items-start space-x-2 text-xs">
                  <Award className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-emerald-900 block">Action Step:</span>
                    <span className="text-slate-700">
                      {tip.actionableStep}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: OUTREACH MESSAGE TEMPLATE BUILDER */}
      {activeTab === 'outreach' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-[#1F3864]">
                Editable Employer Outreach Message
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {t.recipientEmployer} <span className="font-bold text-[#1F3864]">{employerName}</span> ({pathwayTitle})
              </p>
            </div>

            <button
              onClick={handleCopy}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95 cursor-pointer shrink-0"
            >
              {copiedToast ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedToast ? t.copiedToast : t.copyTemplateBtn}</span>
            </button>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
              <Edit3 className="w-3.5 h-3.5 text-[#C9A227]" />
              <span>Customize text before sending:</span>
            </label>

            <textarea
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              rows={11}
              className="w-full p-4 rounded-2xl border border-slate-300 font-sans text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1F3864] leading-relaxed bg-slate-50/50"
            />
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-xs text-blue-900 flex items-start space-x-3">
            <Send className="w-4 h-4 text-[#1F3864] shrink-0 mt-0.5" />
            <p>
              <strong>Tip:</strong> You can copy this message and send it directly via email or present it when visiting local South London schools, health centres, or charity hubs in person.
            </p>
          </div>
        </div>
      )}

      {/* TAB 3: 7-DAY ACTION PLAN CHECKLIST */}
      {activeTab === 'actionPlan' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-[#1F3864]">
                Your 7-Day UK Career Action Plan
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Check off tasks as you complete them throughout your first week.
              </p>
            </div>

            {/* Overall Progress Meter */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="text-right">
                <span className="text-xs font-bold text-[#1F3864] block">
                  {completedCount} / {actionPlanState.length} Done
                </span>
                <span className="text-[10px] text-slate-500">{progressPercent}% Completed</span>
              </div>
              <div className="w-20 bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Steps List */}
          <div className="space-y-3">
            {actionPlanState.map((step) => {
              const isDone = step.completed;

              return (
                <div
                  key={step.id}
                  onClick={() => handleStepClick(step.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start space-x-4 select-none ${
                    isDone
                      ? 'bg-emerald-50/70 border-emerald-300 text-slate-700'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-lg flex items-center justify-center border shrink-0 mt-0.5 transition-colors ${
                      isDone
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {isDone && <Check className="w-4 h-4 stroke-[3]" />}
                  </div>

                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#1F3864] uppercase tracking-wider">
                        Day {step.dayNumber}: {step.title}
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1 shrink-0">
                        <Clock className="w-3 h-3" />
                        {step.timeEstimate}
                      </span>
                    </div>

                    <p className={`text-xs ${isDone ? 'line-through text-slate-500' : 'text-slate-700'}`}>
                      {step.task}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
