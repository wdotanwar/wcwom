import type { PrimaryReadinessPathway } from '@/lib/types';

export const ENGINE_VERSION = 'cjse-0.1.0';

export interface ProvisionalRulesetConfig {
  ruleset_version: string;
  approval_status: 'draft_pending_founder_approval' | 'approved';
  approved_by: string | null;
  approved_at: string | null;
  founder_review_notes: string;

  /**
   * Provisional factor weight allocations (sum = 100).
   * Requires founder (Hafiza) sign-off before production release.
   */
  weights: {
    capability_alignment_max: number;
    practical_accessibility_max: number;
    conditions_and_reliability_max: number;
  };

  /**
   * Sub-factor allocations within each factor.
   */
  sub_weights: {
    essential_skills_max: number;
    relevant_experience_max: number;
    qualification_status_max: number;
    english_fit_max: number;
    desirable_skills_bonus_max: number;

    shift_and_days_max: number;
    commute_duration_max: number;
    return_travel_cost_max: number;

    pay_alignment_max: number;
    reliability_and_clarity_max: number;
  };

  /**
   * Provisional deductions & missing/uncertain handling rules.
   */
  deductions_and_penalties: {
    // Missing desirable skills carry 0 penalty and never block application
    missing_desirable_skill_penalty: number;
    // Overseas experience carries 0 penalty; counted equivalently to UK experience
    overseas_experience_penalty: number;
    unclear_shift_pattern_score_ratio: number;
    unconfirmed_overseas_qual_score_ratio: number;
    unclear_written_english_score_ratio: number;
    unclear_prorata_pay_score_ratio: number;
    unknown_travel_score_ratio: number;
    flexible_conflict_score_ratio: number;
    conflicting_source_notes_deduction: number;
    missing_pay_basis_deduction: number;
    untraceable_channel_deduction: number;
    upfront_fee_concern_deduction: number;
  };

  /**
   * Provisional fixed-constraint policy.
   */
  fixed_constraints_policy: {
    fixed_conflict_sets_subscore_zero: boolean;
    /**
     * When an applicant specifies maximum_return_travel_cost_gbp without an explicit
     * travel_cost_limit_is_fixed boolean (as in the staging demo fixture),
     * treat the travel budget cap as fixed unless explicitly marked false.
     */
    treat_explicit_travel_budget_as_fixed_when_flag_omitted: boolean;
  };

  /**
   * Provisional Readiness Pathway Layer (RPL) priority order when multiple signals appear.
   * Note: training/development suggestions NEVER alter overall_score.
   */
  pathway_priority_order: PrimaryReadinessPathway[];
}

export const PROVISIONAL_RULESET_V1: ProvisionalRulesetConfig = {
  ruleset_version: '0.1.0-provisional-draft',
  approval_status: 'draft_pending_founder_approval',
  approved_by: null,
  approved_at: null,
  founder_review_notes:
    'PROVISIONAL DRAFT RULESET — Numeric weights, deductions, missing-info ratios, and multi-issue conflict priorities are provisional engineering defaults awaiting founder (Hafiza) review and approval.',
  weights: {
    capability_alignment_max: 45,
    practical_accessibility_max: 35,
    conditions_and_reliability_max: 20,
  },
  sub_weights: {
    essential_skills_max: 22,
    relevant_experience_max: 10,
    qualification_status_max: 6,
    english_fit_max: 5,
    desirable_skills_bonus_max: 2,

    shift_and_days_max: 17,
    commute_duration_max: 10,
    return_travel_cost_max: 8,

    pay_alignment_max: 10,
    reliability_and_clarity_max: 10,
  },
  deductions_and_penalties: {
    missing_desirable_skill_penalty: 0,
    overseas_experience_penalty: 0,
    unclear_shift_pattern_score_ratio: 0.65,
    unconfirmed_overseas_qual_score_ratio: 0.5,
    unclear_written_english_score_ratio: 0.6,
    unclear_prorata_pay_score_ratio: 0.6,
    unknown_travel_score_ratio: 0.7,
    flexible_conflict_score_ratio: 0.45,
    conflicting_source_notes_deduction: 3,
    missing_pay_basis_deduction: 2,
    untraceable_channel_deduction: 2,
    upfront_fee_concern_deduction: 6,
  },
  fixed_constraints_policy: {
    fixed_conflict_sets_subscore_zero: true,
    treat_explicit_travel_budget_as_fixed_when_flag_omitted: true,
  },
  pathway_priority_order: [
    'Consider another role',
    'Clarify a job requirement or condition',
    'Address a specific capability gap',
    'Apply now',
  ],
};
