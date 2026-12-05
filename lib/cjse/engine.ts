import crypto from 'node:crypto';
import { sanitizeProfileForScoring } from '@/lib/server/isolation';
import type {
  ApplicantProfile,
  CJSEAssessmentInputSnapshot,
  CJSEAssessmentOutput,
  PrimaryReadinessPathway,
  SimulatedTravelContext,
  Vacancy,
} from '@/lib/types';
import {
  evaluateCapabilityAlignment,
  evaluateConditionsAndReliability,
  evaluatePracticalAccessibility,
} from './evaluators';
import {
  ENGINE_VERSION,
  PROVISIONAL_RULESET_V1,
  type ProvisionalRulesetConfig,
} from './ruleset';

export interface AssessVacancyInput {
  profile: ApplicantProfile;
  vacancy: Vacancy;
  /**
   * Simulated journey values are ONLY used when data_origin === 'synthetic_demo'.
   * For live_user or authorised_research, pass liveTravelContext if calculated.
   */
  simulatedTravelContext?: SimulatedTravelContext | null;
  liveTravelContext?: {
    journey_minutes: number | null;
    return_travel_cost_gbp: number | null;
  } | null;
  ruleset?: ProvisionalRulesetConfig;
  assessedAt?: string;
  assessmentId?: string;
}

function buildRoleSpecificCapabilityStep(
  vacancy: Vacancy,
  missingEssentialSkills: string[],
  totalRelevantYears: number
): string {
  const sector = (vacancy.sector ?? 'this sector').toLowerCase();
  const title = vacancy.title;

  if (missingEssentialSkills.length > 0) {
    const firstMissing = missingEssentialSkills[0];
    return `Complete a short, targeted refresher in "${firstMissing}" tailored to ${title} (${sector}) — for example, practising ${firstMissing} workflows and terminology used in local ${sector} roles — before applying. (Completing a future step leaves your current suitability score unchanged at this stage.)`;
  }

  return `Gain targeted practical familiarity for ${title} (${sector}) through a brief shadowing or structured practice module to bridge the ${vacancy.minimum_relevant_years ?? 1}-year experience gap. (Current suitability score remains unchanged until new evidence is recorded.)`;
}

function resolveTravelContext(input: AssessVacancyInput): {
  journey_minutes: number | null;
  return_travel_cost_gbp: number | null;
  source: 'simulated_demo' | 'live_or_user_input' | 'unknown';
} {
  // Simulated travel information is strictly isolated to synthetic_demo execution
  if (
    input.profile.data_origin === 'synthetic_demo' &&
    input.vacancy.data_origin === 'synthetic_demo' &&
    input.simulatedTravelContext
  ) {
    return {
      journey_minutes: input.simulatedTravelContext.simulated_journey_minutes ?? null,
      return_travel_cost_gbp: input.simulatedTravelContext.simulated_return_travel_cost_gbp ?? null,
      source: 'simulated_demo',
    };
  }

  if (input.liveTravelContext) {
    return {
      journey_minutes: input.liveTravelContext.journey_minutes ?? null,
      return_travel_cost_gbp: input.liveTravelContext.return_travel_cost_gbp ?? null,
      source: 'live_or_user_input',
    };
  }

  return {
    journey_minutes: null,
    return_travel_cost_gbp: null,
    source: 'unknown',
  };
}

function dedupeStrings(items: string[]): string[] {
  return [...new Set(items.map((s) => s.trim()).filter(Boolean))];
}

/**
 * Contextual Job Suitability Engine (CJSE) + Readiness Pathway Layer (RPL).
 * Pure, deterministic, identity-neutral assessment of one applicant profile against one vacancy.
 */
export function assessApplicantAgainstVacancy(
  input: AssessVacancyInput
): CJSEAssessmentOutput {
  const ruleset = input.ruleset ?? PROVISIONAL_RULESET_V1;
  const assessedAt = input.assessedAt ?? new Date().toISOString();
  const assessmentId =
    input.assessmentId ??
    `assess_${assessedAt.replace(/[:.]/g, '-')}_${crypto.randomBytes(4).toString('hex')}`;

  // Strip display_name and demo_ethnic_background before any scoring logic executes
  const scoringProfile = sanitizeProfileForScoring(input.profile);
  const travelContext = resolveTravelContext(input);

  const inputSnapshot: CJSEAssessmentInputSnapshot = {
    profile: scoringProfile,
    vacancy: input.vacancy,
    travel_context: travelContext,
  };

  // Evaluate the three CJSE factors independently
  const capability = evaluateCapabilityAlignment(scoringProfile, input.vacancy, ruleset);
  const accessibility = evaluatePracticalAccessibility(
    scoringProfile,
    input.vacancy,
    travelContext,
    ruleset
  );
  const conditions = evaluateConditionsAndReliability(scoringProfile, input.vacancy, ruleset);

  // Current suitability score (0 - 100), calculated strictly BEFORE readiness pathway suggestions
  const overallScore = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        capability.factor.score + accessibility.factor.score + conditions.factor.score
      )
    )
  );

  const allFixedConflicts = dedupeStrings([
    ...accessibility.fixedConflicts,
    ...conditions.fixedConflicts,
  ]);
  const allMissingInfo = dedupeStrings([
    ...accessibility.missingInformation,
    ...conditions.missingInformation,
  ]);
  const allConflictingInfo = dedupeStrings([
    ...accessibility.conflictingInformation,
    ...conditions.conflictingInformation,
  ]);
  const allWarningFlags = dedupeStrings(conditions.warningFlags);
  const allClarificationQuestions = dedupeStrings([
    ...capability.clarificationQuestions,
    ...accessibility.clarificationQuestions,
    ...conditions.clarificationQuestions,
  ]);
  const allSupportingEvidence = dedupeStrings([
    ...capability.evidence,
    ...accessibility.evidence,
    ...conditions.evidence,
  ]);

  // Readiness Pathway Layer (RPL) — choose exactly ONE primary pathway using documented priority order.
  // Never modifies overallScore.
  let primaryPathway: PrimaryReadinessPathway;
  let pathwayExplanation: string;
  let recommendedAction: string;

  const hasMaterialClarificationNeed =
    conditions.hasUpfrontFeeConcern ||
    capability.qualificationUnconfirmed ||
    capability.englishNeedsClarification ||
    allConflictingInfo.length > 0 ||
    allMissingInfo.length > 0;

  const hasAddressableCapabilityGap =
    capability.essentialSkillsMissing.length > 0 ||
    capability.capabilityGaps.length > 0;

  if (allFixedConflicts.length > 0) {
    primaryPathway = 'Consider another role';
    pathwayExplanation = `Confirmed conflict with a fixed personal constraint: ${allFixedConflicts.join(
      ' '
    )}`;
    recommendedAction = `Keep looking for a ${input.vacancy.sector ?? 'local'} role whose confirmed hours, commute, travel cost, and pay fit your fixed requirements.`;
  } else if (hasMaterialClarificationNeed) {
    primaryPathway = 'Clarify a job requirement or condition';

    if (conditions.hasUpfrontFeeConcern) {
      pathwayExplanation =
        'The vacancy source includes a recorded reliability concern (an upfront payment request before interview and/or no independently traceable application channel) that must be verified before proceeding.';
      recommendedAction =
        'Do not make any payment. Verify the employer through an official, independently traceable recruitment channel first.';
    } else if (capability.qualificationUnconfirmed) {
      pathwayExplanation =
        'Relevant experience aligns, but employer acceptance of your overseas qualification for this role is unconfirmed and cannot be assumed without evidence.';
      recommendedAction =
        'Contact the employer or recruitment lead to confirm whether your qualification is accepted for this role before submitting a full application.';
    } else {
      const reasons: string[] = [];
      if (allConflictingInfo.length > 0) reasons.push(...allConflictingInfo);
      if (allMissingInfo.length > 0) reasons.push(...allMissingInfo);
      if (capability.englishNeedsClarification) {
        reasons.push('written English depth required for day-to-day duties needs confirmation');
      }
      pathwayExplanation = `Material role conditions remain unconfirmed or conflicting: ${reasons.join(
        ' '
      )}`;
      recommendedAction =
        allClarificationQuestions.length > 0
          ? `Ask the employer to confirm: ${allClarificationQuestions.join(' ')}`
          : 'Confirm the missing vacancy terms directly with the employer before applying.';
    }
  } else if (hasAddressableCapabilityGap) {
    primaryPathway = 'Address a specific capability gap';
    const gapLabel =
      capability.essentialSkillsMissing.length > 0
        ? capability.essentialSkillsMissing.join(', ')
        : capability.capabilityGaps.join(', ');
    pathwayExplanation = `Practical conditions align, but there is a specific essential capability gap for ${input.vacancy.title}: ${gapLabel}.`;
    recommendedAction = buildRoleSpecificCapabilityStep(
      input.vacancy,
      capability.essentialSkillsMissing,
      capability.totalRelevantYears
    );
  } else {
    primaryPathway = 'Apply now';
    const desirableNote =
      capability.desirableSkillsMissing.length > 0
        ? ` Note that ${capability.desirableSkillsMissing.join(
            ', '
          )} is listed as desirable only and does not block your application.`
        : '';
    pathwayExplanation = `Your essential capabilities, relevant experience, and practical constraints fit the confirmed terms for ${input.vacancy.title}.${desirableNote}`;
    recommendedAction =
      input.vacancy.data_origin === 'synthetic_demo'
        ? 'Demo vacancy — review the matched evidence and clarification notes (direct applying is disabled for demo vacancies).'
        : 'Proceed with your application using the verified application channel, highlighting your matching essential skills and relevant experience.';
  }

  const plainEnglishSummary = [
    `Current suitability score: ${overallScore}/100 (${primaryPathway}).`,
    capability.factor.headline + '.',
    accessibility.factor.headline + '.',
    conditions.factor.headline + '.',
  ].join(' ');

  return {
    assessment_id: assessmentId,
    profile_id: scoringProfile.profile_id,
    vacancy_id: input.vacancy.vacancy_id,
    data_origin: input.vacancy.data_origin,
    assessed_at: assessedAt,
    engine_version: ENGINE_VERSION,
    ruleset_version: ruleset.ruleset_version,
    input_snapshot: inputSnapshot,
    overall_score: overallScore,
    plain_english_summary: plainEnglishSummary,
    capability_alignment: capability.factor,
    practical_accessibility: accessibility.factor,
    conditions_and_reliability: conditions.factor,
    supporting_evidence: allSupportingEvidence,
    essential_capability_gaps: capability.capabilityGaps,
    desirable_capability_gaps: capability.desirableGaps,
    fixed_conflicts: allFixedConflicts,
    missing_information: allMissingInfo,
    conflicting_information: allConflictingInfo,
    warning_flags: allWarningFlags,
    primary_readiness_pathway: primaryPathway,
    pathway_explanation: pathwayExplanation,
    clarification_questions: allClarificationQuestions,
    recommended_action: recommendedAction,
  };
}
