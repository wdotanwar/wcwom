export type EducationLevel = 'school' | 'college' | 'overseas_degree' | 'uk_degree' | 'postgraduate';
export type EnglishComfort = 'comfortable' | 'okay' | 'prefer_own_language';
export type HoursAvailable = 'full_time' | 'part_time' | 'school_hours' | 'weekends_only';
export type MaxTravelDistance = 'walking' | '3_miles' | '5_miles' | 'anywhere';
export type ConfidenceLevel = 'low' | 'medium' | 'high';

export interface AssessmentData {
  skills: string[];
  education: EducationLevel | '';
  englishComfort: EnglishComfort | '';
  hoursAvailable: HoursAvailable | '';
  maxTravelDistance: MaxTravelDistance | '';
  ukWorkExperience: boolean | null;
  confidenceLevel: ConfidenceLevel | '';
}

export interface PathwayScore {
  pathwayId: string;
  score: number; // 0 - 100
  label: 'Highly suitable' | 'Suitable' | 'Exploratory';
  breakdown: {
    skillsMatch: number;      // max 35
    educationMatch: number;   // max 20
    hoursMatch: number;       // max 20
    travelMatch: number;      // max 15
    confidenceBonus: number;  // max 10
  };
  whyFits: string;
}

export interface Pathway {
  id: string;
  title: string;
  category: string;
  description: string;
  typicalRoles: string[];
  salaryRange: string;
  employerCount: number;
  iconName: string;
}

export type TrustSignalStatus = 'tick' | 'partial' | 'cross';

export interface TrustSignal {
  id: string;
  name: string;
  description: string;
  status: TrustSignalStatus;
  notes: string;
}

export interface Employer {
  id: string;
  pathwayId: string;
  name: string;
  area: string;
  distanceMiles: number;
  roleType: string;
  hours: string;
  indicativePay: string;
  trustScore: number; // 0 - 100
  trustBand: 'green' | 'amber' | 'red';
  verifiedDate: string;
  signals: TrustSignal[];
  about: string;
  address: string;
}

export interface CVTip {
  id: string;
  title: string;
  category: string;
  content: string;
  actionableStep: string;
}

export interface ActionPlanStep {
  id: string;
  dayNumber: number;
  title: string;
  task: string;
  timeEstimate: string;
  completed: boolean;
}

// =========================================================
// PHASE 01: DATA FOUNDATION & CONTEXTUAL SUITABILITY ENGINE
// =========================================================

export type DataOrigin = 'synthetic_demo' | 'authorised_research' | 'live_user';

export type ProfileCreationMethod = 'cv_upload' | 'guided_questions' | 'cv_plus_questions';

export type QualificationAcceptanceStatus =
  | 'accepted'
  | 'not_accepted'
  | 'unconfirmed'
  | 'pending_confirmation'
  | null;

export interface EducationRecord {
  qualification: string | null;
  country: string | null;
  acceptance_for_this_role?: boolean | string | null;
  qualification_acceptance_status?: QualificationAcceptanceStatus;
}

export interface WorkHistoryItem {
  role: string;
  relevant_years: number;
  country: string;
}

export interface VolunteeringItem {
  role: string;
  years?: number | null;
  country?: string | null;
  skills?: string[];
}

export interface AvailabilityWindow {
  days: string[];
  start: string | null;
  end: string | null;
}

export interface ApplicantProfile {
  profile_id: string;
  data_origin: DataOrigin;
  // Identity & demographic metadata — MUST NEVER enter scoring or capability inference
  display_name?: string | null;
  demo_ethnic_background?: string | null;

  // Profile creation provenance (CV upload, guided questions, or CV + supplementary questions)
  creation_method?: ProfileCreationMethod;
  cv_extracted_fields?: string[];
  confirmed_by_applicant?: boolean;

  // Practical circumstances (caring commitments captured solely via availability impact)
  area: string | null;
  postcode_district: string | null;
  availability: AvailabilityWindow;
  availability_is_fixed: boolean | null;
  availability_note: string | null;
  maximum_commute_minutes: number | null;
  commute_limit_is_fixed: boolean | null;
  maximum_return_travel_cost_gbp: number | null;
  travel_cost_limit_is_fixed?: boolean | null;
  minimum_hourly_pay_gbp: number | null;
  minimum_pay_is_fixed: boolean | null;

  // Capability information
  education: EducationRecord;
  work_history: WorkHistoryItem[];
  skills: string[];
  transferable_skills?: string[];
  volunteering_experience?: VolunteeringItem[];
  english_for_work: string | null;

  created_at?: string;
  updated_at?: string;
}

/**
 * Identity-stripped profile representation passed into the CJSE.
 * Excludes display_name and demo_ethnic_background by construction.
 */
export type ScoringApplicantProfile = Omit<
  ApplicantProfile,
  'display_name' | 'demo_ethnic_background'
>;

export type VacancyPublicationStatus =
  | 'sample'
  | 'draft'
  | 'pending_review'
  | 'published'
  | 'expired'
  | 'closed';

export interface Vacancy {
  vacancy_id: string;
  data_origin: DataOrigin;
  source_provider: string | null;
  external_id: string | null;
  status: string | null;
  publication_status: VacancyPublicationStatus;

  employer: string | null;
  title: string;
  sector: string | null;
  area: string | null;
  location: string | null;
  postcode_district: string | null;
  contract_type: string | null;

  working_days: string[] | null;
  shift_start: string | null;
  shift_end: string | null;
  weekly_hours: number | null;
  full_time_reference_hours?: number | null;

  advertised_hourly_pay_gbp: number | null;
  advertised_annual_pay_gbp: number | null;
  annual_pay_basis: string | null;
  pay_is_fixed: boolean | null;

  minimum_relevant_years: number | null;
  essential_skills: string[];
  desirable_skills: string[];
  essential_qualification: string | null;
  english_requirement: string | null;

  source_label: string | null;
  source_notes: string[];
  source_url: string | null;
  application_url: string | null;
  posting_date: string | null;
  expiry_date: string | null;
  last_checked_date: string | null;
  missing_or_conflicting_info: string[];

  created_at?: string;
  updated_at?: string;
}

export type OrganisationType = 'employer' | 'community organisation';
export type OrganisationEvidenceStatus =
  | 'Pending evidence match'
  | 'Willing to work'
  | 'Signed'
  | 'Active';

export interface OrganisationRegisterEntry {
  organisation_id: string;
  name: string;
  type: OrganisationType;
  website: string | null;
  evidence_status: OrganisationEvidenceStatus | string;
  visibility: 'staff_only' | 'approved_public';

  // Brief register fields
  contact_or_branch: string | null;
  contact_date: string | null;
  evidence_reference: string | null;
  agreed_scope: string | null;
  public_display_permission: boolean;
  next_action: string | null;
  employer_vacancy_activity: string | null;
  community_referral_activity: string | null;
  approved_public_name: string | null;
  approved_public_logo_url: string | null;

  created_at?: string;
  updated_at?: string;
}

export type PrimaryReadinessPathway =
  | 'Apply now'
  | 'Address a specific capability gap'
  | 'Clarify a job requirement or condition'
  | 'Consider another role';

export interface FactorAssessment {
  factor_key: 'capability_alignment' | 'practical_accessibility' | 'conditions_and_reliability';
  factor_title: string;
  score: number;
  max_score: number;
  status: 'compatible' | 'partial_or_uncertain' | 'gap_identified' | 'fixed_conflict' | 'concern_flagged';
  headline: string;
  findings: string[];
  evidence: string[];
}

export interface SimulatedTravelContext {
  simulated_journey_minutes: number | null;
  simulated_return_travel_cost_gbp: number | null;
}

export interface CJSEAssessmentInputSnapshot {
  profile: ScoringApplicantProfile;
  vacancy: Vacancy;
  travel_context: {
    journey_minutes: number | null;
    return_travel_cost_gbp: number | null;
    source: 'simulated_demo' | 'live_or_user_input' | 'unknown';
  };
}

/**
 * Complete 24-field structured assessment output defined by Phase 01 specification.
 */
export interface CJSEAssessmentOutput {
  assessment_id: string;
  profile_id: string;
  vacancy_id: string;
  data_origin: DataOrigin;
  assessed_at: string;
  engine_version: string;
  ruleset_version: string;
  input_snapshot: CJSEAssessmentInputSnapshot;
  overall_score: number;
  plain_english_summary: string;
  capability_alignment: FactorAssessment;
  practical_accessibility: FactorAssessment;
  conditions_and_reliability: FactorAssessment;
  supporting_evidence: string[];
  essential_capability_gaps: string[];
  desirable_capability_gaps: string[];
  fixed_conflicts: string[];
  missing_information: string[];
  conflicting_information: string[];
  warning_flags: string[];
  primary_readiness_pathway: PrimaryReadinessPathway;
  pathway_explanation: string;
  clarification_questions: string[];
  recommended_action: string;
}

export interface AssessmentCaseRecord {
  case_id: string;
  data_origin: DataOrigin;
  profile_id: string;
  vacancy_id: string;
  scenario: string;
  simulated_journey_minutes: number | null;
  simulated_return_travel_cost_gbp: number | null;
  expected_primary_pathway: PrimaryReadinessPathway;
  expected_findings: string[];
  actual_result: CJSEAssessmentOutput | null;
}

export interface ImportEntityCount {
  received: number;
  inserted: number;
  updated: number;
  invalid: number;
  failed: number;
}

export interface ImportSummary {
  import_id: string;
  imported_at: string;
  source_file: string;
  schema_version: string;
  profiles: ImportEntityCount;
  vacancies: ImportEntityCount;
  assessment_cases: ImportEntityCount;
  organisation_register: ImportEntityCount;
  totals: ImportEntityCount;
  ethnic_distribution_check: Record<string, number>;
  errors: string[];
}
