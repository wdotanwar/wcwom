'use client';

import React, { useState } from 'react';
import {
  AssessmentData,
  EducationLevel,
  EnglishComfort,
  ProfileCreationMethod,
} from '@/lib/types';
import { UI_STRINGS } from '@/lib/i18n';
import {
  SKILL_OPTIONS,
  EDUCATION_OPTIONS,
  ENGLISH_OPTIONS,
  HOURS_OPTIONS,
  TRAVEL_OPTIONS,
} from '@/lib/data';
import {
  ChevronLeft,
  ChevronRight,
  Check,
  AlertCircle,
  Sparkles,
  FileUp,
  ClipboardList,
  CheckCircle2,
} from 'lucide-react';

interface AssessmentScreenProps {
  initialData: AssessmentData;
  onComplete: (data: AssessmentData) => void;
}

interface MissingPrompt {
  key: string;
  question: string;
  reason: string;
}

export const AssessmentScreen: React.FC<AssessmentScreenProps> = ({
  initialData,
  onComplete,
}) => {
  const t = UI_STRINGS;
  const [creationMethod, setCreationMethod] = useState<ProfileCreationMethod>('guided_questions');
  const [cvText, setCvText] = useState<string>('');
  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [extractError, setExtractError] = useState<string>('');
  const [extractedSummary, setExtractedSummary] = useState<{
    qualification: string;
    qualificationCountry: string;
    skillsText: string;
    workYears: number;
    workCountry: string;
    missingQuestions: MissingPrompt[];
    confirmed: boolean;
  } | null>(null);

  const [currentStep, setCurrentStep] = useState<number>(1);
  const totalSteps = 7;
  const [errorMsg, setErrorMsg] = useState<string>('');

  const [formData, setFormData] = useState<AssessmentData>(initialData);

  const mapExtractedToGuidedData = (payload: {
    education?: { qualification?: string | null; country?: string | null };
    skills?: string[];
    work_history?: Array<{ role: string; relevant_years: number; country: string }>;
    english_for_work?: string | null;
  }) => {
    const joinedSkills = (payload.skills ?? []).join(' ').toLowerCase();
    const mappedSkills: string[] = [];
    if (joinedSkills.includes('admin') || joinedSkills.includes('office') || joinedSkills.includes('data')) {
      mappedSkills.push('admin');
    }
    if (joinedSkills.includes('customer') || joinedSkills.includes('reception') || joinedSkills.includes('enquir')) {
      mappedSkills.push('customer_service');
    }
    if (joinedSkills.includes('child') || joinedSkills.includes('nursery') || joinedSkills.includes('early years')) {
      mappedSkills.push('childcare');
    }
    if (joinedSkills.includes('care')) mappedSkills.push('care_support');
    if (joinedSkills.includes('clean') || joinedSkills.includes('housekeeping')) mappedSkills.push('cleaning');
    if (joinedSkills.includes('retail') || joinedSkills.includes('cash')) mappedSkills.push('retail');
    if (joinedSkills.includes('cook') || joinedSkills.includes('kitchen') || joinedSkills.includes('catering')) {
      mappedSkills.push('catering');
    }
    if (joinedSkills.includes('teach') || joinedSkills.includes('school') || joinedSkills.includes('tutor')) {
      mappedSkills.push('teaching_assistant');
    }
    if (mappedSkills.length === 0 && (payload.skills?.length ?? 0) > 0) {
      mappedSkills.push('other');
    }

    const qualStr = (payload.education?.qualification ?? '').toLowerCase();
    const countryStr = (payload.education?.country ?? '').toLowerCase();
    let edu: EducationLevel | '' = formData.education;
    if (qualStr) {
      if (qualStr.includes('master') || qualStr.includes('postgrad') || qualStr.includes('msc')) {
        edu = 'postgraduate';
      } else if (qualStr.includes('degree') || qualStr.includes('bachelor')) {
        edu = countryStr === 'uk' ? 'uk_degree' : 'overseas_degree';
      } else if (qualStr.includes('diploma') || qualStr.includes('level 3') || qualStr.includes('a level')) {
        edu = 'college';
      } else {
        edu = 'school';
      }
    }

    const engStr = (payload.english_for_work ?? '').toLowerCase();
    let eng: EnglishComfort | '' = formData.englishComfort;
    if (engStr) {
      if (engStr.includes('fluent') || engStr.includes('confident') || engStr.includes('detailed')) {
        eng = 'comfortable';
      } else if (engStr.includes('basic') || engStr.includes('learning')) {
        eng = 'prefer_own_language';
      } else {
        eng = 'okay';
      }
    }

    const hasUkWork = (payload.work_history ?? []).some(
      (w) => (w.country ?? '').trim().toLowerCase() === 'uk'
    );

    setFormData((prev) => ({
      ...prev,
      skills: mappedSkills.length > 0 ? mappedSkills : prev.skills,
      education: edu,
      englishComfort: eng,
      ukWorkExperience:
        (payload.work_history?.length ?? 0) > 0 ? hasUkWork : prev.ukWorkExperience,
    }));
  };

  const handleCvFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setExtractError('');
    try {
      const text = await file.text();
      setCvText(text);
    } catch {
      setExtractError('Could not read text from the selected file. You can paste your CV text below.');
    }
  };

  const handleExtractFromCv = async () => {
    setExtractError('');
    if (cvText.trim().length < 20) {
      setExtractError('Please paste or upload at least a short summary of your CV (20+ characters).');
      return;
    }
    setIsExtracting(true);
    try {
      const res = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'cv', text: cvText }),
      });
      const data = await res.json();
      if (!res.ok) {
        setExtractError(data.error || 'Could not extract CV details.');
        return;
      }
      const ext = data.extracted;
      const totalYears = (ext.work_history ?? []).reduce(
        (sum: number, w: { relevant_years?: number }) => sum + (w.relevant_years ?? 0),
        0
      );
      setExtractedSummary({
        qualification: ext.education?.qualification ?? '',
        qualificationCountry: ext.education?.country ?? '',
        skillsText: (ext.skills ?? []).join(', '),
        workYears: totalYears,
        workCountry: ext.work_history?.[0]?.country ?? '',
        missingQuestions: data.missing_questions ?? [],
        confirmed: false,
      });
      mapExtractedToGuidedData(ext);
      if (creationMethod === 'cv_plus_questions') {
        // Jump straight to hours/practical circumstances if capabilities were extracted
        setCurrentStep(4);
      }
    } catch {
      setExtractError('Network error while extracting CV details.');
    } finally {
      setIsExtracting(false);
    }
  };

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
      {/* Profile Creation Method Selector (Guided Questions / CV Upload / CV + Missing Questions) */}
      <div className="bg-white p-6 rounded-3xl border border-rose-100 shadow-[0_4px_20px_rgba(220,170,190,0.06)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-black text-[#331828]">How would you like to build your profile?</h2>
            <p className="text-xs text-[#6B4C5F]">
              Choose guided questions, CV upload, or CV upload with questions only for missing details.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { id: 'guided_questions' as ProfileCreationMethod, label: 'Guided Questions', icon: ClipboardList },
            { id: 'cv_upload' as ProfileCreationMethod, label: 'CV Upload', icon: FileUp },
            { id: 'cv_plus_questions' as ProfileCreationMethod, label: 'CV + Missing Details', icon: Sparkles },
          ].map((opt) => {
            const Icon = opt.icon;
            const active = creationMethod === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setCreationMethod(opt.id)}
                className={`p-3.5 rounded-2xl border text-left flex items-center gap-2.5 text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'border-[#C0486E] bg-rose-50 text-[#331828] ring-2 ring-[#C0486E]/20'
                    : 'border-rose-100 text-[#5C3E50] hover:border-rose-200 bg-white'
                }`}
              >
                <Icon className="w-4 h-4 text-[#C0486E] shrink-0" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {(creationMethod === 'cv_upload' || creationMethod === 'cv_plus_questions') && (
          <div className="pt-3 border-t border-rose-100/80 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="text-xs font-bold text-[#331828]">
                Upload a plain-text CV (.txt/.md) or paste your CV below
              </label>
              <input
                type="file"
                accept=".txt,.md,.csv"
                onChange={handleCvFileChange}
                className="text-xs text-[#6B4C5F] file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-rose-50 file:text-[#C0486E] hover:file:bg-rose-100 cursor-pointer"
              />
            </div>

            <textarea
              value={cvText}
              onChange={(e) => setCvText(e.target.value)}
              rows={4}
              placeholder="Paste your CV summary, work history (including overseas roles), education, and skills..."
              className="w-full rounded-2xl border border-rose-200 p-3.5 text-xs text-[#331828] focus:outline-none focus:ring-2 focus:ring-[#C0486E]/30"
            />

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleExtractFromCv}
                disabled={isExtracting}
                className="bg-[#C0486E] hover:bg-[#99264E] disabled:opacity-50 text-white px-5 py-2.5 rounded-2xl text-xs font-bold transition-colors cursor-pointer"
              >
                {isExtracting ? 'Extracting Details...' : 'Extract & Review CV Details'}
              </button>
              <span className="text-[11px] text-[#8A6679]">
                We will not re-ask information already found in your CV.
              </span>
            </div>

            {extractError && (
              <div className="p-3 rounded-2xl bg-red-50 text-red-700 text-xs font-semibold flex items-center gap-2 border border-red-200">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{extractError}</span>
              </div>
            )}

            {extractedSummary && (
              <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#331828]">Confirm or edit extracted CV details</span>
                  <button
                    type="button"
                    onClick={() =>
                      setExtractedSummary((prev) =>
                        prev ? { ...prev, confirmed: !prev.confirmed } : prev
                      )
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold cursor-pointer ${
                      extractedSummary.confirmed
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-white text-[#C0486E] border border-rose-200'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{extractedSummary.confirmed ? 'Confirmed' : 'Confirm Details'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#6B4C5F] mb-1">
                      Qualification
                    </label>
                    <input
                      type="text"
                      value={extractedSummary.qualification}
                      onChange={(e) =>
                        setExtractedSummary((prev) =>
                          prev ? { ...prev, qualification: e.target.value, confirmed: false } : prev
                        )
                      }
                      className="w-full rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs text-[#331828]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#6B4C5F] mb-1">
                      Qualification Country
                    </label>
                    <input
                      type="text"
                      value={extractedSummary.qualificationCountry}
                      onChange={(e) =>
                        setExtractedSummary((prev) =>
                          prev
                            ? { ...prev, qualificationCountry: e.target.value, confirmed: false }
                            : prev
                        )
                      }
                      className="w-full rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs text-[#331828]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#6B4C5F] mb-1">
                    Extracted Skills
                  </label>
                  <input
                    type="text"
                    value={extractedSummary.skillsText}
                    onChange={(e) =>
                      setExtractedSummary((prev) =>
                        prev ? { ...prev, skillsText: e.target.value, confirmed: false } : prev
                      )
                    }
                    className="w-full rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs text-[#331828]"
                  />
                </div>

                {extractedSummary.missingQuestions.length > 0 && (
                  <div className="pt-1 space-y-1">
                    <span className="font-bold text-[#331828] block">
                      Remaining missing details ({extractedSummary.missingQuestions.length}):
                    </span>
                    <ul className="list-disc pl-4 space-y-0.5 text-[#5C3E50]">
                      {extractedSummary.missingQuestions.map((q) => (
                        <li key={q.key}>{q.question}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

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
