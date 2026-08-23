'use client';

import React, { useState } from 'react';
import { AssessmentData } from '@/lib/types';
import { UI_STRINGS } from '@/lib/i18n';
import {
  SKILL_OPTIONS,
  EDUCATION_OPTIONS,
  ENGLISH_OPTIONS,
  HOURS_OPTIONS,
  TRAVEL_OPTIONS,
} from '@/lib/data';
import { ChevronLeft, ChevronRight, Check, AlertCircle, Sparkles } from 'lucide-react';

interface AssessmentScreenProps {
  initialData: AssessmentData;
  onComplete: (data: AssessmentData) => void;
}

export const AssessmentScreen: React.FC<AssessmentScreenProps> = ({
  initialData,
  onComplete,
}) => {
  const t = UI_STRINGS;
  const [currentStep, setCurrentStep] = useState<number>(1);
  const totalSteps = 7;
  const [errorMsg, setErrorMsg] = useState<string>('');

  const [formData, setFormData] = useState<AssessmentData>(initialData);

  // Skill toggle (multi-select)
  const toggleSkill = (skillId: string) => {
    setErrorMsg('');
    const currentSkills = formData.skills || [];
    if (currentSkills.includes(skillId)) {
      setFormData({
        ...formData,
        skills: currentSkills.filter((s) => s !== skillId),
      });
    } else {
      setFormData({
        ...formData,
        skills: [...currentSkills, skillId],
      });
    }
  };

  // Generic field update helper
  const updateField = <K extends keyof AssessmentData>(field: K, value: AssessmentData[K]) => {
    setErrorMsg('');
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Step validation check
  const validateStep = (step: number): boolean => {
    if (step === 1) {
      if (!formData.skills || formData.skills.length === 0) {
        setErrorMsg(t.selectError || 'Please select at least one skill to continue.');
        return false;
      }
    } else if (step === 2) {
      if (!formData.education) {
        setErrorMsg(t.selectError);
        return false;
      }
    } else if (step === 3) {
      if (!formData.englishComfort) {
        setErrorMsg(t.selectError);
        return false;
      }
    } else if (step === 4) {
      if (!formData.hoursAvailable) {
        setErrorMsg(t.selectError);
        return false;
      }
    } else if (step === 5) {
      if (!formData.maxTravelDistance) {
        setErrorMsg(t.selectError);
        return false;
      }
    } else if (step === 6) {
      if (formData.ukWorkExperience === null) {
        setErrorMsg(t.selectError);
        return false;
      }
    } else if (step === 7) {
      if (!formData.confidenceLevel) {
        setErrorMsg(t.selectError);
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < totalSteps) {
        setCurrentStep((prev) => prev + 1);
      } else {
        onComplete(formData);
      }
    }
  };

  const handleBack = () => {
    setErrorMsg('');
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const progressPct = Math.round((currentStep / totalSteps) * 100);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-14 space-y-8 font-sans">
      {/* Step Header & Progress Bar */}
      <div className="space-y-4 bg-white p-6 rounded-3xl border border-rose-100 shadow-[0_4px_20px_rgba(220,170,190,0.06)]">
        <div className="flex items-center justify-between text-xs font-black text-[#331828]">
          <span className="uppercase tracking-widest text-[#C0486E]">
            {t.assessmentStepOf.replace('{current}', String(currentStep)).replace('{total}', String(totalSteps))}
          </span>
          <span className="text-[#C0486E] font-bold">{progressPct}% Completed</span>
        </div>

        {/* Visual Progress Bar */}
        <div className="w-full bg-rose-50 h-3 rounded-full overflow-hidden p-0.5 border border-rose-100/60">
          <div
            className="bg-gradient-to-r from-[#D9467A] to-[#C0486E] h-full transition-all duration-300 rounded-full"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Main Question Card Container */}
      <div className="bg-white rounded-[32px] p-8 sm:p-12 border border-rose-100 shadow-[0_8px_30px_rgba(220,170,190,0.08)] min-h-[420px] flex flex-col justify-between">
        <div>
          {/* STEP 1: SKILLS (MULTI-SELECT) */}
          {currentStep === 1 && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-black text-[#331828] leading-tight">
                  {t.q1Title}
                </h2>
                <p className="text-xs sm:text-sm text-[#6B4C5F] leading-relaxed">
                  {t.q1Subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {SKILL_OPTIONS.map((item) => {
                  const isSelected = (formData.skills || []).includes(item.id);

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleSkill(item.id)}
                      className={`p-5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer min-h-[64px] ${
                        isSelected
                          ? 'border-[#C0486E] bg-rose-50/80 font-bold text-[#331828] shadow-xs ring-2 ring-[#C0486E]/20'
                          : 'border-rose-100/80 hover:border-rose-200 text-[#5C3E50] bg-white'
                      }`}
                    >
                      <span className="text-sm font-semibold">{item.label}</span>
                      <div
                        className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                          isSelected ? 'bg-[#C0486E] border-[#C0486E] text-white' : 'border-rose-200 bg-white'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: HIGHEST EDUCATION */}
          {currentStep === 2 && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-black text-[#331828] leading-tight">
                  {t.q2Title}
                </h2>
                <p className="text-xs sm:text-sm text-[#6B4C5F] leading-relaxed">
                  {t.q2Subtitle}
                </p>
              </div>

              <div className="space-y-4">
                {EDUCATION_OPTIONS.map((item) => {
                  const isSelected = formData.education === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => updateField('education', item.id)}
                      className={`w-full p-5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer min-h-[60px] ${
                        isSelected
                          ? 'border-[#C0486E] bg-rose-50/80 font-bold text-[#331828] shadow-xs ring-2 ring-[#C0486E]/20'
                          : 'border-rose-100/80 hover:border-rose-200 text-[#5C3E50] bg-white'
                      }`}
                    >
                      <span className="text-sm font-semibold">{item.label}</span>
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors ${
                          isSelected ? 'border-4 border-[#C0486E] bg-white' : 'border-rose-200 bg-white'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: ENGLISH COMFORT */}
          {currentStep === 3 && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-black text-[#331828] leading-tight">
                  {t.q3Title}
                </h2>
                <p className="text-xs sm:text-sm text-[#6B4C5F] leading-relaxed">
                  {t.q3Subtitle}
                </p>
              </div>

              <div className="space-y-4">
                {ENGLISH_OPTIONS.map((item) => {
                  const isSelected = formData.englishComfort === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => updateField('englishComfort', item.id as any)}
                      className={`w-full p-5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer min-h-[60px] ${
                        isSelected
                          ? 'border-[#C0486E] bg-rose-50/80 font-bold text-[#331828] shadow-xs ring-2 ring-[#C0486E]/20'
                          : 'border-rose-100/80 hover:border-rose-200 text-[#5C3E50] bg-white'
                      }`}
                    >
                      <span className="text-sm font-semibold">{item.label}</span>
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors ${
                          isSelected ? 'border-4 border-[#C0486E] bg-white' : 'border-rose-200 bg-white'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 4: HOURS AVAILABLE */}
          {currentStep === 4 && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-black text-[#331828] leading-tight">
                  {t.q4Title}
                </h2>
                <p className="text-xs sm:text-sm text-[#6B4C5F] leading-relaxed">
                  {t.q4Subtitle}
                </p>
              </div>

              <div className="space-y-4">
                {HOURS_OPTIONS.map((item) => {
                  const isSelected = formData.hoursAvailable === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => updateField('hoursAvailable', item.id)}
                      className={`w-full p-5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer min-h-[60px] ${
                        isSelected
                          ? 'border-[#C0486E] bg-rose-50/80 font-bold text-[#331828] shadow-xs ring-2 ring-[#C0486E]/20'
                          : 'border-rose-100/80 hover:border-rose-200 text-[#5C3E50] bg-white'
                      }`}
                    >
                      <span className="text-sm font-semibold">{item.label}</span>
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors ${
                          isSelected ? 'border-4 border-[#C0486E] bg-white' : 'border-rose-200 bg-white'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 5: MAX TRAVEL DISTANCE */}
          {currentStep === 5 && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-black text-[#331828] leading-tight">
                  {t.q5Title}
                </h2>
                <p className="text-xs sm:text-sm text-[#6B4C5F] leading-relaxed">
                  {t.q5Subtitle}
                </p>
              </div>

              <div className="space-y-4">
                {TRAVEL_OPTIONS.map((item) => {
                  const isSelected = formData.maxTravelDistance === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => updateField('maxTravelDistance', item.id)}
                      className={`w-full p-5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer min-h-[60px] ${
                        isSelected
                          ? 'border-[#C0486E] bg-rose-50/80 font-bold text-[#331828] shadow-xs ring-2 ring-[#C0486E]/20'
                          : 'border-rose-100/80 hover:border-rose-200 text-[#5C3E50] bg-white'
                      }`}
                    >
                      <span className="text-sm font-semibold">{item.label}</span>
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors ${
                          isSelected ? 'border-4 border-[#C0486E] bg-white' : 'border-rose-200 bg-white'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 6: ANY UK WORK EXPERIENCE */}
          {currentStep === 6 && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-black text-[#331828] leading-tight">
                  {t.q6Title}
                </h2>
                <p className="text-xs sm:text-sm text-[#6B4C5F] leading-relaxed">
                  {t.q6Subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <button
                  type="button"
                  onClick={() => updateField('ukWorkExperience', true)}
                  className={`p-6 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer min-h-[100px] ${
                    formData.ukWorkExperience === true
                      ? 'border-[#C0486E] bg-rose-50/80 font-bold text-[#331828] shadow-xs ring-2 ring-[#C0486E]/20'
                      : 'border-rose-100/80 hover:border-rose-200 text-[#5C3E50] bg-white'
                  }`}
                >
                  <span className="text-base font-extrabold">{t.yesLabel}</span>
                  <span className="text-xs text-[#8A6679] font-normal leading-relaxed">I have worked in an office, school, shop, or clinic in the UK before.</span>
                </button>

                <button
                  type="button"
                  onClick={() => updateField('ukWorkExperience', false)}
                  className={`p-6 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer min-h-[100px] ${
                    formData.ukWorkExperience === false
                      ? 'border-[#C0486E] bg-rose-50/80 font-bold text-[#331828] shadow-xs ring-2 ring-[#C0486E]/20'
                      : 'border-rose-100/80 hover:border-rose-200 text-[#5C3E50] bg-white'
                  }`}
                >
                  <span className="text-base font-extrabold">{t.noLabel}</span>
                  <span className="text-xs text-[#8A6679] font-normal leading-relaxed">I have work experience overseas or this is my first formal role in the UK.</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 7: CONFIDENCE LEVEL */}
          {currentStep === 7 && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-black text-[#331828] leading-tight">
                  {t.q7Title}
                </h2>
                <p className="text-xs sm:text-sm text-[#6B4C5F] leading-relaxed">
                  {t.q7Subtitle}
                </p>
              </div>

              <div className="space-y-4">
                {[
                  { id: 'low', label: t.confLow },
                  { id: 'medium', label: t.confMed },
                  { id: 'high', label: t.confHigh },
                ].map((item) => {
                  const isSelected = formData.confidenceLevel === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => updateField('confidenceLevel', item.id as any)}
                      className={`w-full p-5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer min-h-[60px] ${
                        isSelected
                          ? 'border-[#C0486E] bg-rose-50/80 font-bold text-[#331828] shadow-xs ring-2 ring-[#C0486E]/20'
                          : 'border-rose-100/80 hover:border-rose-200 text-[#5C3E50] bg-white'
                      }`}
                    >
                      <span className="text-sm font-semibold pr-4">{item.label}</span>
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 transition-colors ${
                          isSelected ? 'border-4 border-[#C0486E] bg-white' : 'border-rose-200 bg-white'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Error Notification */}
        {errorMsg && (
          <div className="mt-6 p-4 rounded-2xl bg-red-50 text-red-700 text-xs font-semibold flex items-center gap-2 border border-red-200">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Bottom Nav Buttons */}
        <div className="pt-8 border-t border-rose-100/80 flex items-center justify-between gap-4 mt-8">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStep === 1}
            className={`px-6 py-3.5 rounded-2xl text-xs font-extrabold flex items-center gap-2 transition-colors cursor-pointer ${
              currentStep === 1
                ? 'opacity-30 text-slate-400 cursor-not-allowed'
                : 'bg-rose-50 text-[#C0486E] hover:bg-rose-100'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{t.btnBack}</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="bg-gradient-to-r from-[#D9467A] via-[#C0486E] to-[#99264E] hover:from-[#C8386D] hover:to-[#831F42] text-white px-8 py-4 rounded-2xl font-black text-xs sm:text-sm flex items-center gap-2 shadow-md shadow-rose-300/30 transition-all active:scale-[0.98] cursor-pointer"
          >
            <span>{currentStep === totalSteps ? t.btnSeeResults : t.btnNext}</span>
            {currentStep === totalSteps ? (
              <Sparkles className="w-4 h-4 text-rose-200" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
