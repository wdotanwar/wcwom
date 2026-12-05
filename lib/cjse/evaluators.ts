import type {
  FactorAssessment,
  ScoringApplicantProfile,
  Vacancy,
} from '@/lib/types';
import type { ProvisionalRulesetConfig } from './ruleset';

export interface CapabilityEvaluationResult {
  factor: FactorAssessment;
  essentialSkillsMet: string[];
  essentialSkillsMissing: string[];
  desirableSkillsMet: string[];
  desirableSkillsMissing: string[];
  totalRelevantYears: number;
  overseasYears: number;
  ukYears: number;
  qualificationUnconfirmed: boolean;
  qualificationMissing: boolean;
  englishNeedsClarification: boolean;
  englishShortfall: boolean;
  capabilityGaps: string[];
  desirableGaps: string[];
  clarificationQuestions: string[];
  evidence: string[];
}

export interface AccessibilityEvaluationResult {
  factor: FactorAssessment;
  fixedConflicts: string[];
  missingInformation: string[];
  conflictingInformation: string[];
  clarificationQuestions: string[];
  evidence: string[];
}

export interface ConditionsEvaluationResult {
  factor: FactorAssessment;
  fixedConflicts: string[];
  missingInformation: string[];
  conflictingInformation: string[];
  warningFlags: string[];
  clarificationQuestions: string[];
  evidence: string[];
  hasUpfrontFeeConcern: boolean;
  hasUnclearPay: boolean;
}

function normalizeToken(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function collectApplicantSkills(profile: ScoringApplicantProfile): Set<string> {
  const tokens = new Set<string>();
  for (const skill of profile.skills ?? []) {
    if (skill) tokens.add(normalizeToken(skill));
  }
  for (const skill of profile.transferable_skills ?? []) {
    if (skill) tokens.add(normalizeToken(skill));
  }
  for (const vol of profile.volunteering_experience ?? []) {
    for (const s of vol.skills ?? []) {
      if (s) tokens.add(normalizeToken(s));
    }
  }
  return tokens;
}

function skillMatches(applicantSkills: Set<string>, requiredSkill: string): boolean {
  const req = normalizeToken(requiredSkill);
  if (applicantSkills.has(req)) return true;
  for (const owned of applicantSkills) {
    if (owned.includes(req) || req.includes(owned)) {
      return true;
    }
  }
  return false;
}

function parseTimeToMinutes(timeStr: string | null | undefined): number | null {
  if (!timeStr) return null;
  const match = /^(\d{1,2}):(\d{2})$/.exec(timeStr.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
}

function extractTimeWindowsFromNotes(notes: string[]): string[] {
  const windows: string[] = [];
  const pattern = /(\d{2}:\d{2})\s*(?:to|–|-|and)\s*(\d{2}:\d{2})/gi;
  for (const note of notes) {
    let m: RegExpExecArray | null;
    pattern.lastIndex = 0;
    while ((m = pattern.exec(note)) !== null) {
      windows.push(`${m[1]}–${m[2]}`);
    }
  }
  return [...new Set(windows)];
}

export function evaluateCapabilityAlignment(
  profile: ScoringApplicantProfile,
  vacancy: Vacancy,
  ruleset: ProvisionalRulesetConfig
): CapabilityEvaluationResult {
  const sub = ruleset.sub_weights;
  const ded = ruleset.deductions_and_penalties;
  const applicantSkills = collectApplicantSkills(profile);

  const essentialSkills = vacancy.essential_skills ?? [];
  const desirableSkills = vacancy.desirable_skills ?? [];

  const essentialSkillsMet = essentialSkills.filter((s) => skillMatches(applicantSkills, s));
  const essentialSkillsMissing = essentialSkills.filter((s) => !skillMatches(applicantSkills, s));
  const desirableSkillsMet = desirableSkills.filter((s) => skillMatches(applicantSkills, s));
  const desirableSkillsMissing = desirableSkills.filter((s) => !skillMatches(applicantSkills, s));

  const essentialRatio =
    essentialSkills.length === 0 ? 1 : essentialSkillsMet.length / essentialSkills.length;
  const essentialSkillsScore = sub.essential_skills_max * essentialRatio;

  const desirableRatio =
    desirableSkills.length === 0 ? 1 : desirableSkillsMet.length / desirableSkills.length;
  const desirableBonusScore = sub.desirable_skills_bonus_max * desirableRatio;

  // Work history + volunteering experience (recognise overseas equally, never penalise)
  const workHistory = profile.work_history ?? [];
  const volunteering = profile.volunteering_experience ?? [];

  let ukYears = 0;
  let overseasYears = 0;
  const roleSummaries: string[] = [];

  for (const item of workHistory) {
    const yrs = Number(item.relevant_years ?? 0);
    const country = (item.country ?? '').trim();
    const isUk = country.toLowerCase() === 'uk' || country.toLowerCase() === 'united kingdom';
    if (isUk) ukYears += yrs;
    else overseasYears += yrs;
    if (item.role) {
      roleSummaries.push(
        `${yrs} yr${yrs === 1 ? '' : 's'} ${item.role}${country ? ` (${country})` : ''}`
      );
    }
  }

  let volunteeringYears = 0;
  for (const v of volunteering) {
    if (typeof v.years === 'number' && v.years > 0) {
      volunteeringYears += v.years;
    }
    if (v.role) {
      roleSummaries.push(
        `${v.years ?? 0} yr${v.years === 1 ? '' : 's'} volunteering: ${v.role}${
          v.country ? ` (${v.country})` : ''
        }`
      );
    }
  }

  const totalRelevantYears = ukYears + overseasYears + volunteeringYears;
  const minYears = vacancy.minimum_relevant_years ?? 0;

  let experienceScore = sub.relevant_experience_max;
  if (minYears > 0) {
    if (totalRelevantYears >= minYears) {
      experienceScore = sub.relevant_experience_max;
    } else if (totalRelevantYears > 0) {
      experienceScore = Math.max(
        2,
        sub.relevant_experience_max * (totalRelevantYears / minYears)
      );
    } else {
      experienceScore = 2;
    }
  }

  // Qualification requirement & acceptance uncertainty
  const reqQual = vacancy.essential_qualification?.trim() ?? null;
  const applicantQual = profile.education?.qualification?.trim() ?? null;
  const qualCountry = profile.education?.country?.trim() ?? null;
  const acceptanceRaw = profile.education?.acceptance_for_this_role;
  const acceptanceStatus = profile.education?.qualification_acceptance_status;

  let qualificationScore = sub.qualification_status_max;
  let qualificationUnconfirmed = false;
  let qualificationMissing = false;

  if (reqQual) {
    const reqLower = normalizeToken(reqQual);
    const appLower = applicantQual ? normalizeToken(applicantQual) : '';
    const isUkQual = qualCountry?.toLowerCase() === 'uk' || qualCountry?.toLowerCase() === 'united kingdom';

    if (acceptanceRaw === false || acceptanceStatus === 'not_accepted') {
      qualificationMissing = true;
      qualificationScore = 0;
    } else if (
      acceptanceRaw === null ||
      acceptanceStatus === 'unconfirmed' ||
      acceptanceStatus === 'pending_confirmation'
    ) {
      qualificationUnconfirmed = true;
      qualificationScore =
        sub.qualification_status_max * ded.unconfirmed_overseas_qual_score_ratio;
    } else if (
      applicantQual &&
      (reqLower.includes(appLower) ||
        appLower.includes(reqLower.replace(' or accepted equivalent', '').trim()))
    ) {
      qualificationScore = sub.qualification_status_max;
    } else if (applicantQual && !isUkQual) {
      qualificationUnconfirmed = true;
      qualificationScore =
        sub.qualification_status_max * ded.unconfirmed_overseas_qual_score_ratio;
    } else if (!applicantQual) {
      qualificationMissing = true;
      qualificationScore = 0;
    } else {
      // Applicant holds another UK qualification that may need checking against equivalent
      qualificationUnconfirmed = true;
      qualificationScore =
        sub.qualification_status_max * ded.unconfirmed_overseas_qual_score_ratio;
    }
  }

  // Job-related English evaluation
  const engReq = (vacancy.english_requirement ?? '').trim();
  const engActual = (profile.english_for_work ?? '').trim();
  const engReqLower = normalizeToken(engReq);
  const engActualLower = normalizeToken(engActual);

  let englishScore = sub.english_fit_max;
  let englishNeedsClarification = false;
  const englishShortfall = false;

  if (engReqLower.includes('strong written')) {
    if (
      engActualLower.includes('difficult') ||
      engActualLower.includes('finds complex') ||
      engActualLower.includes('basic') ||
      !engActual
    ) {
      englishNeedsClarification = true;
      englishScore = sub.english_fit_max * ded.unclear_written_english_score_ratio;
    }
  } else if (!engActual && engReq) {
    englishNeedsClarification = true;
    englishScore = sub.english_fit_max * ded.unclear_written_english_score_ratio;
  }

  const rawFactorScore =
    essentialSkillsScore +
    experienceScore +
    qualificationScore +
    englishScore +
    desirableBonusScore;
  const score = Math.round(Math.min(ruleset.weights.capability_alignment_max, rawFactorScore));

  const findings: string[] = [];
  const evidence: string[] = [];
  const clarificationQuestions: string[] = [];
  const capabilityGaps: string[] = [];
  const desirableGaps: string[] = [];

  if (essentialSkillsMet.length > 0) {
    findings.push(`Meets essential skills: ${essentialSkillsMet.join(', ')}.`);
    evidence.push(`Essential skills matched: ${essentialSkillsMet.join(', ')}`);
  }

  if (essentialSkillsMissing.length > 0) {
    for (const missing of essentialSkillsMissing) {
      capabilityGaps.push(`Missing essential skill: ${missing}`);
    }
    findings.push(
      `Missing essential skill${essentialSkillsMissing.length > 1 ? 's' : ''}: ${essentialSkillsMissing.join(
        ', '
      )}.`
    );
    evidence.push(`Vacancy essential skills required: ${essentialSkills.join(', ')}`);
  }

  if (overseasYears > 0) {
    const overseasText =
      `Recognised ${overseasYears} year${overseasYears === 1 ? '' : 's'} of relevant overseas work experience` +
      (ukYears > 0 ? ` alongside ${ukYears} year${ukYears === 1 ? '' : 's'} in the UK.` : '.');
    findings.push(overseasText);
    evidence.push(`Work history recorded: ${roleSummaries.join('; ')}`);
  } else if (ukYears > 0) {
    findings.push(
      `Relevant UK experience recorded (${ukYears} year${ukYears === 1 ? '' : 's'}).`
    );
    evidence.push(`Work history recorded: ${roleSummaries.join('; ')}`);
  }

  if (minYears > 0 && totalRelevantYears < minYears) {
    capabilityGaps.push(
      `Relevant experience (${totalRelevantYears} yrs) is below stated minimum (${minYears} yrs)`
    );
    findings.push(
      `Vacancy asks for ${minYears} year${minYears === 1 ? '' : 's'} of relevant experience; profile shows ${totalRelevantYears}.`
    );
  }

  if (qualificationUnconfirmed && reqQual) {
    findings.push(
      `Holds ${applicantQual ?? 'an overseas qualification'}${
        qualCountry ? ` (${qualCountry})` : ''
      }; employer acceptance against "${reqQual}" is unconfirmed and equivalence is left open until verified.`
    );
    evidence.push(
      `Vacancy essential qualification: ${reqQual}; applicant qualification: ${
        applicantQual ?? 'Not stated'
      } (${qualCountry ?? 'Country unspecified'})`
    );
    clarificationQuestions.push(
      `Does the employer accept ${applicantQual ?? 'this overseas qualification'}${
        qualCountry ? ` from ${qualCountry}` : ''
      } as an accepted equivalent to "${reqQual}"?`
    );
  } else if (qualificationMissing && reqQual) {
    capabilityGaps.push(`Essential qualification required: ${reqQual}`);
    findings.push(`Vacancy requires "${reqQual}", which is not yet confirmed on the profile.`);
  }

  if (englishNeedsClarification) {
    findings.push(
      `Vacancy asks for "${engReq}" while the applicant "${engActual || 'has not specified written English level'}"; clarify what level of written English is actually needed in practice.`
    );
    evidence.push(`Vacancy English requirement: ${engReq}; Profile note: ${engActual || 'Unspecified'}`);
    clarificationQuestions.push(
      `What level and type of written English tasks are required for "${engReq}" in day-to-day work?`
    );
  } else if (engReq) {
    findings.push(`Job-related English ("${engActual || 'stated ability'}") fits "${engReq}".`);
  }

  if (desirableSkillsMissing.length > 0) {
    for (const d of desirableSkillsMissing) {
      desirableGaps.push(`Desirable skill not yet held: ${d}`);
    }
    findings.push(
      `Missing desirable skill${desirableSkillsMissing.length > 1 ? 's' : ''} (${desirableSkillsMissing.join(
        ', '
      )}) — treated as desirable only and does not block an application.`
    );
    evidence.push(`Vacancy desirable skills: ${desirableSkills.join(', ')}`);
  } else if (desirableSkillsMet.length > 0) {
    findings.push(`Also holds desirable skills: ${desirableSkillsMet.join(', ')}.`);
  }

  let status: FactorAssessment['status'] = 'compatible';
  if (capabilityGaps.length > 0) {
    status = 'gap_identified';
  } else if (qualificationUnconfirmed || englishNeedsClarification) {
    status = 'partial_or_uncertain';
  }

  const headline =
    capabilityGaps.length > 0
      ? `Capability gap identified: ${essentialSkillsMissing[0] ?? capabilityGaps[0]}`
      : qualificationUnconfirmed
      ? 'Relevant experience fits, but overseas qualification acceptance needs confirmation'
      : englishNeedsClarification
      ? 'Core experience and skills align; written English level needs clarification'
      : desirableSkillsMissing.length > 0
      ? 'Essential capabilities met (desirable gaps do not block applying)'
      : 'Capability alignment is compatible with role requirements';

  return {
    factor: {
      factor_key: 'capability_alignment',
      factor_title: 'Capability Alignment',
      score,
      max_score: ruleset.weights.capability_alignment_max,
      status,
      headline,
      findings,
      evidence,
    },
    essentialSkillsMet,
    essentialSkillsMissing,
    desirableSkillsMet,
    desirableSkillsMissing,
    totalRelevantYears,
    overseasYears,
    ukYears,
    qualificationUnconfirmed,
    qualificationMissing,
    englishNeedsClarification,
    englishShortfall,
    capabilityGaps,
    desirableGaps,
    clarificationQuestions,
    evidence,
  };
}

export function evaluatePracticalAccessibility(
  profile: ScoringApplicantProfile,
  vacancy: Vacancy,
  travelContext: {
    journey_minutes: number | null;
    return_travel_cost_gbp: number | null;
    source: 'simulated_demo' | 'live_or_user_input' | 'unknown';
  },
  ruleset: ProvisionalRulesetConfig
): AccessibilityEvaluationResult {
  const sub = ruleset.sub_weights;
  const ded = ruleset.deductions_and_penalties;

  const findings: string[] = [];
  const evidence: string[] = [];
  const fixedConflicts: string[] = [];
  const missingInformation: string[] = [];
  const conflictingInformation: string[] = [];
  const clarificationQuestions: string[] = [];

  const notes = vacancy.source_notes ?? [];
  const notesJoined = notes.join(' ');
  const notesLower = notesJoined.toLowerCase();

  const availDays = (profile.availability?.days ?? []).map((d) => d.trim());
  const availDaysSet = new Set(availDays.map((d) => d.toLowerCase()));
  const availStartMin = parseTimeToMinutes(profile.availability?.start);
  const availEndMin = parseTimeToMinutes(profile.availability?.end);
  const availIsFixed = profile.availability_is_fixed === true;
  const availNote = (profile.availability_note ?? '').trim();

  // 1. Shift & Working-Day Compatibility
  let shiftScore = sub.shift_and_days_max;

  const extractedWindows = extractTimeWindowsFromNotes(notes);
  const mentionsSaturdays = notesLower.includes('saturday');
  const mentionsFlexibleHours = notesLower.includes('flexible');
  const hasConflictingWindows = extractedWindows.length > 1;
  const applicantCannotWorkSaturdays =
    !availDaysSet.has('saturday') || availNote.toLowerCase().includes('cannot work saturdays');

  if (vacancy.working_days === null || !vacancy.shift_start || !vacancy.shift_end) {
    shiftScore = sub.shift_and_days_max * ded.unclear_shift_pattern_score_ratio;

    if (hasConflictingWindows) {
      conflictingInformation.push(
        `Conflicting shift windows stated across vacancy sources (${extractedWindows.join(' vs ')}).`
      );
    } else {
      missingInformation.push('Specific working days and fixed shift start/end times are not confirmed.');
    }

    if (mentionsSaturdays) {
      missingInformation.push(
        'Vacancy source mentions occasional Saturdays without confirming whether Saturday shifts are compulsory.'
      );
      clarificationQuestions.push(
        'Which exact working days and shift start/end hours apply, and are Saturday shifts compulsory?'
      );
      findings.push(
        `Shift pattern is unconfirmed${
          extractedWindows.length > 0 ? ` (sources cite ${extractedWindows.join(' and ')})` : ''
        } and mentions occasional Saturdays without stating if they are compulsory${
          applicantCannotWorkSaturdays ? ' (applicant is unavailable on Saturdays).' : '.'
        }`
      );
    } else if (mentionsFlexibleHours) {
      clarificationQuestions.push(
        'Which confirmed working days and shift hours are available within the flexible schedule?'
      );
      findings.push(
        'Working days and exact shift times are unconfirmed in the vacancy record (notes indicate flexible hours).'
      );
    } else {
      clarificationQuestions.push('What are the confirmed working days and shift start/end times?');
      findings.push('Working days and shift hours are missing and remain unresolved.');
    }

    if (notes.length > 0) {
      evidence.push(...notes.map((n) => `Vacancy source note: ${n}`));
    }
  } else {
    const vacDays = vacancy.working_days;
    const missingDays = vacDays.filter((d) => !availDaysSet.has(d.toLowerCase()));
    const vacStartMin = parseTimeToMinutes(vacancy.shift_start);
    const vacEndMin = parseTimeToMinutes(vacancy.shift_end);

    const timeOutsideWindow =
      availStartMin !== null &&
      availEndMin !== null &&
      vacStartMin !== null &&
      vacEndMin !== null &&
      (vacStartMin < availStartMin || vacEndMin > availEndMin);

    if (missingDays.length > 0 || timeOutsideWindow) {
      const weekendOnlyNote =
        availDaysSet.size > 0 &&
        [...availDaysSet].every((d) => d === 'saturday' || d === 'sunday');

      const detailParts: string[] = [];
      if (missingDays.length > 0) {
        detailParts.push(
          weekendOnlyNote
            ? `stated weekday shifts (${vacDays.join(', ')}) fall outside fixed weekend-only availability (${availDays.join(', ')})`
            : `required days (${vacDays.join(', ')}) fall outside available days (${availDays.join(', ')})`
        );
      }
      if (timeOutsideWindow) {
        detailParts.push(
          `shift window (${vacancy.shift_start}–${vacancy.shift_end}) falls outside stated availability (${profile.availability.start}–${profile.availability.end})`
        );
      }

      if (availIsFixed) {
        shiftScore = 0;
        const conflictMsg = `Fixed availability conflict: ${detailParts.join(' and ')}.`;
        fixedConflicts.push(conflictMsg);
        findings.push(conflictMsg);
      } else {
        shiftScore = sub.shift_and_days_max * ded.flexible_conflict_score_ratio;
        findings.push(`Flexible availability note: ${detailParts.join(' and ')}.`);
      }
    } else {
      findings.push(
        `Stated shifts (${vacDays.join(', ')} ${vacancy.shift_start}–${vacancy.shift_end}) fit applicant availability.`
      );
    }
    evidence.push(
      `Vacancy schedule: ${vacDays.join(', ')} ${vacancy.shift_start}–${vacancy.shift_end}; Applicant availability: ${availDays.join(', ')} ${profile.availability.start ?? '?'}–${profile.availability.end ?? '?'} (${availIsFixed ? 'fixed' : 'flexible'})`
    );
  }

  // 2. Commute Duration Compatibility
  let commuteScore = sub.commute_duration_max;
  const maxCommute = profile.maximum_commute_minutes;
  const commuteFixed = profile.commute_limit_is_fixed === true;
  const journeyMin = travelContext.journey_minutes;

  if (journeyMin === null || maxCommute === null) {
    commuteScore = sub.commute_duration_max * ded.unknown_travel_score_ratio;
    if (journeyMin === null) {
      missingInformation.push('Door-to-door journey duration is not yet confirmed.');
      findings.push('Journey duration is unresolved until commute route details are confirmed.');
    }
  } else if (journeyMin > maxCommute) {
    if (commuteFixed) {
      commuteScore = 0;
      const msg = `Fixed commute conflict: ${
        travelContext.source === 'simulated_demo' ? 'simulated journey' : 'estimated journey'
      } (${journeyMin} mins) exceeds fixed commute limit (${maxCommute} mins).`;
      fixedConflicts.push(msg);
      findings.push(msg);
    } else {
      commuteScore = sub.commute_duration_max * ded.flexible_conflict_score_ratio;
      findings.push(
        `Journey (${journeyMin} mins) exceeds flexible commute target (${maxCommute} mins).`
      );
    }
    evidence.push(`Journey time: ${journeyMin} mins vs limit ${maxCommute} mins (${commuteFixed ? 'fixed' : 'flexible'})`);
  } else {
    findings.push(
      `Journey time (${journeyMin} mins) is within applicant's ${maxCommute}-minute limit.`
    );
    evidence.push(`Journey time: ${journeyMin} mins <= ${maxCommute} mins limit`);
  }

  // 3. Return Travel Cost Compatibility
  let costScore = sub.return_travel_cost_max;
  const maxCost = profile.maximum_return_travel_cost_gbp;
  const costFixed =
    profile.travel_cost_limit_is_fixed !== undefined &&
    profile.travel_cost_limit_is_fixed !== null
      ? profile.travel_cost_limit_is_fixed
      : ruleset.fixed_constraints_policy.treat_explicit_travel_budget_as_fixed_when_flag_omitted &&
        maxCost !== null;
  const returnCost = travelContext.return_travel_cost_gbp;

  if (returnCost === null || maxCost === null) {
    costScore = sub.return_travel_cost_max * ded.unknown_travel_score_ratio;
    if (returnCost === null) {
      missingInformation.push('Return travel fare is not yet confirmed.');
      findings.push('Return travel cost remains unresolved.');
    }
  } else if (returnCost > maxCost) {
    if (costFixed) {
      costScore = 0;
      const msg = `Fixed travel budget conflict: return fare (£${returnCost.toFixed(
        2
      )}) exceeds fixed travel budget (£${maxCost.toFixed(2)}).`;
      fixedConflicts.push(msg);
      findings.push(msg);
    } else {
      costScore = sub.return_travel_cost_max * ded.flexible_conflict_score_ratio;
      findings.push(
        `Return fare (£${returnCost.toFixed(2)}) exceeds flexible travel budget (£${maxCost.toFixed(
          2
        )}).`
      );
    }
    evidence.push(
      `Return travel cost: £${returnCost.toFixed(2)} vs budget £${maxCost.toFixed(2)} (${
        costFixed ? 'fixed' : 'flexible'
      })`
    );
  } else {
    findings.push(
      `Return travel cost (£${returnCost.toFixed(2)}) is within applicant's £${maxCost.toFixed(
        2
      )} budget.`
    );
    evidence.push(`Return travel cost: £${returnCost.toFixed(2)} <= £${maxCost.toFixed(2)} budget`);
  }

  const rawScore = shiftScore + commuteScore + costScore;
  const score = Math.round(Math.min(ruleset.weights.practical_accessibility_max, rawScore));

  let status: FactorAssessment['status'] = 'compatible';
  if (fixedConflicts.length > 0) {
    status = 'fixed_conflict';
  } else if (missingInformation.length > 0 || conflictingInformation.length > 0) {
    status = 'partial_or_uncertain';
  }

  const headline =
    fixedConflicts.length > 0
      ? fixedConflicts[0]
      : conflictingInformation.length > 0 || missingInformation.length > 0
      ? 'Shift or travel details require clarification before confirming practical fit'
      : 'Schedule, commute time, and travel budget are compatible';

  return {
    factor: {
      factor_key: 'practical_accessibility',
      factor_title: 'Practical Accessibility',
      score,
      max_score: ruleset.weights.practical_accessibility_max,
      status,
      headline,
      findings,
      evidence,
    },
    fixedConflicts,
    missingInformation,
    conflictingInformation,
    clarificationQuestions,
    evidence,
  };
}

export function evaluateConditionsAndReliability(
  profile: ScoringApplicantProfile,
  vacancy: Vacancy,
  ruleset: ProvisionalRulesetConfig
): ConditionsEvaluationResult {
  const sub = ruleset.sub_weights;
  const ded = ruleset.deductions_and_penalties;

  const findings: string[] = [];
  const evidence: string[] = [];
  const fixedConflicts: string[] = [];
  const missingInformation: string[] = [];
  const conflictingInformation: string[] = [];
  const warningFlags: string[] = [];
  const clarificationQuestions: string[] = [];

  const notes = vacancy.source_notes ?? [];
  const notesJoined = notes.join(' ');
  const notesLower = notesJoined.toLowerCase();

  // 1. Pay evaluation (only derive hourly rate from annual salary if full_time_reference_hours & basis are known)
  let payScore = sub.pay_alignment_max;
  let hasUnclearPay = false;
  const minPay = profile.minimum_hourly_pay_gbp;
  const minPayFixed = profile.minimum_pay_is_fixed === true;

  let resolvedHourlyPay: number | null = vacancy.advertised_hourly_pay_gbp;
  let payDerivationNote: string | null = null;

  if (
    resolvedHourlyPay === null &&
    vacancy.advertised_annual_pay_gbp !== null &&
    vacancy.full_time_reference_hours !== null &&
    vacancy.full_time_reference_hours !== undefined &&
    vacancy.full_time_reference_hours > 0
  ) {
    resolvedHourlyPay = Number(
      (vacancy.advertised_annual_pay_gbp / (52 * vacancy.full_time_reference_hours)).toFixed(2)
    );
    payDerivationNote = `Calculated £${resolvedHourlyPay.toFixed(2)}/hr from £${vacancy.advertised_annual_pay_gbp.toLocaleString()} annual salary using ${vacancy.full_time_reference_hours} full-time reference hours/week.`;
  }

  if (resolvedHourlyPay !== null) {
    if (minPay !== null && resolvedHourlyPay < minPay) {
      if (minPayFixed && vacancy.pay_is_fixed !== false) {
        payScore = 0;
        const msg = `Fixed pay conflict: advertised fixed hourly rate (£${resolvedHourlyPay.toFixed(
          2
        )}/hr) is below applicant's fixed minimum (£${minPay.toFixed(2)}/hr).`;
        fixedConflicts.push(msg);
        findings.push(msg);
      } else {
        payScore = sub.pay_alignment_max * ded.flexible_conflict_score_ratio;
        findings.push(
          `Advertised rate (£${resolvedHourlyPay.toFixed(
            2
          )}/hr) is below flexible minimum (£${minPay.toFixed(2)}/hr).`
        );
      }
      evidence.push(
        `Hourly pay: £${resolvedHourlyPay.toFixed(2)}/hr vs applicant minimum £${minPay.toFixed(
          2
        )}/hr (${minPayFixed ? 'fixed' : 'flexible'})`
      );
    } else {
      findings.push(
        `Advertised hourly pay (£${resolvedHourlyPay.toFixed(2)}/hr)${
          minPay !== null ? ` meets applicant minimum (£${minPay.toFixed(2)}/hr)` : ''
        }.${payDerivationNote ? ` ${payDerivationNote}` : ''}`
      );
      evidence.push(
        `Confirmed hourly pay: £${resolvedHourlyPay.toFixed(2)}/hr${
          minPay !== null ? ` >= £${minPay.toFixed(2)}/hr` : ''
        }`
      );
    }
  } else if (vacancy.advertised_annual_pay_gbp !== null) {
    hasUnclearPay = true;
    payScore = sub.pay_alignment_max * ded.unclear_prorata_pay_score_ratio;
    const payMsg =
      `Advertised salary (£${vacancy.advertised_annual_pay_gbp.toLocaleString()} pro rata) cannot be reliably converted to an hourly rate because full-time reference hours are missing; hourly pay remains unresolved.`;
    missingInformation.push(payMsg);
    findings.push(payMsg);
    clarificationQuestions.push(
      'What are the full-time reference hours for the pro-rata salary, or what is the confirmed hourly pay rate?'
    );
    evidence.push(
      `Pay basis recorded: £${vacancy.advertised_annual_pay_gbp.toLocaleString()} (${
        vacancy.annual_pay_basis ?? 'Full-time reference hours missing'
      })`
    );
  } else {
    hasUnclearPay = true;
    payScore = sub.pay_alignment_max * ded.unclear_prorata_pay_score_ratio;
    missingInformation.push('Hourly or annual pay details are not disclosed in the vacancy record.');
    findings.push('Pay rate is missing and remains unresolved.');
    clarificationQuestions.push('What is the confirmed hourly or pro-rata salary for this vacancy?');
  }

  // 2. Reliability, traceability, upfront fee & conflicting source note checks
  let reliabilityScore = sub.reliability_and_clarity_max;
  let hasUpfrontFeeConcern = false;

  const feeMentioned =
    notesLower.includes('payment before interview') ||
    notesLower.includes('upfront fee') ||
    notesLower.includes('fee before') ||
    notesLower.includes('pay a fee');
  const untraceableChannel =
    notesLower.includes('no independently traceable application channel') ||
    notesLower.includes('untraceable');

  if (feeMentioned || untraceableChannel) {
    hasUpfrontFeeConcern = true;
    reliabilityScore -= ded.upfront_fee_concern_deduction;
    if (feeMentioned) {
      warningFlags.push(
        'Recorded concern: advert requests payment before interview — verify recruitment channel before proceeding or making any payment.'
      );
      findings.push(
        'Flagged recorded concern from vacancy source: advert mentions payment before interview. Verify the recruitment channel independently before proceeding or making any payment.'
      );
    }
    if (untraceableChannel) {
      reliabilityScore -= ded.untraceable_channel_deduction;
      warningFlags.push(
        'Recorded concern: no independently traceable application channel is supplied in the vacancy source.'
      );
    }
    clarificationQuestions.push(
      'Can the employer provide an official, independently verifiable recruitment channel and confirm that no upfront payment or interview fee is required?'
    );
    evidence.push(...notes.map((n) => `Recorded source concern: ${n}`));
  }

  const extractedWindows = extractTimeWindowsFromNotes(notes);
  if (extractedWindows.length > 1) {
    reliabilityScore -= ded.conflicting_source_notes_deduction;
    conflictingInformation.push(
      `Source notes contain conflicting shift ranges (${extractedWindows.join(' vs ')}).`
    );
    findings.push(
      `Vacancy sources conflict on shift hours (${extractedWindows.join(' vs ')}).`
    );
  }

  if (hasUnclearPay) {
    reliabilityScore -= ded.missing_pay_basis_deduction;
  }

  if (!feeMentioned && !untraceableChannel && extractedWindows.length <= 1 && !hasUnclearPay) {
    findings.push(
      `Vacancy conditions are clear and traceable${
        vacancy.source_label ? ` (${vacancy.source_label})` : ''
      } with no fee requests or conflicting terms recorded.`
    );
    if (notes.length > 0) {
      evidence.push(...notes.map((n) => `Vacancy source evidence: ${n}`));
    }
  } else if (vacancy.source_label && !evidence.some((e) => e.includes(vacancy.source_label!))) {
    evidence.push(`Source label: ${vacancy.source_label}`);
  }

  reliabilityScore = Math.max(0, reliabilityScore);
  const rawScore = payScore + reliabilityScore;
  const score = Math.round(Math.min(ruleset.weights.conditions_and_reliability_max, rawScore));

  let status: FactorAssessment['status'] = 'compatible';
  if (fixedConflicts.length > 0) {
    status = 'fixed_conflict';
  } else if (hasUpfrontFeeConcern) {
    status = 'concern_flagged';
  } else if (hasUnclearPay || conflictingInformation.length > 0) {
    status = 'partial_or_uncertain';
  }

  const headline = hasUpfrontFeeConcern
    ? 'Recorded reliability concern: upfront payment / untraceable channel flagged for verification'
    : fixedConflicts.length > 0
    ? fixedConflicts[0]
    : hasUnclearPay
    ? 'Pro-rata pay requires full-time reference hours before hourly rate can be verified'
    : 'Pay and vacancy reliability checks are clear';

  return {
    factor: {
      factor_key: 'conditions_and_reliability',
      factor_title: 'Conditions and Vacancy Reliability',
      score,
      max_score: ruleset.weights.conditions_and_reliability_max,
      status,
      headline,
      findings,
      evidence,
    },
    fixedConflicts,
    missingInformation,
    conflictingInformation,
    warningFlags,
    clarificationQuestions,
    evidence,
    hasUpfrontFeeConcern,
    hasUnclearPay,
  };
}
