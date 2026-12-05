import { getDb } from './db';
import { filterLiveProductionRecords, filterPublicOrganisations, sanitizeExternalUrl } from './isolation';
import type {
  ApplicantProfile,
  AssessmentCaseRecord,
  CJSEAssessmentOutput,
  DataOrigin,
  ImportSummary,
  OrganisationRegisterEntry,
  Vacancy,
  VacancyPublicationStatus,
} from '@/lib/types';

function boolToInt(val: boolean | null | undefined): number | null {
  if (val === null || val === undefined) return null;
  return val ? 1 : 0;
}

function intToBool(val: number | null | undefined): boolean | null {
  if (val === null || val === undefined) return null;
  return val === 1;
}

function parseJsonSafe<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mapProfileRow(row: Record<string, unknown>): ApplicantProfile {
  return {
    profile_id: String(row.profile_id),
    data_origin: row.data_origin as DataOrigin,
    display_name: (row.display_name as string | null) ?? null,
    demo_ethnic_background: (row.demo_ethnic_background as string | null) ?? null,
    creation_method: (row.creation_method as ApplicantProfile['creation_method']) ?? 'guided_questions',
    cv_extracted_fields: parseJsonSafe<string[]>(row.cv_extracted_fields_json as string, []),
    confirmed_by_applicant: Number(row.confirmed_by_applicant) === 1,
    area: (row.area as string | null) ?? null,
    postcode_district: (row.postcode_district as string | null) ?? null,
    availability: {
      days: parseJsonSafe<string[]>(row.availability_days_json as string, []),
      start: (row.availability_start as string | null) ?? null,
      end: (row.availability_end as string | null) ?? null,
    },
    availability_is_fixed: intToBool(row.availability_is_fixed as number | null),
    availability_note: (row.availability_note as string | null) ?? null,
    maximum_commute_minutes: (row.maximum_commute_minutes as number | null) ?? null,
    commute_limit_is_fixed: intToBool(row.commute_limit_is_fixed as number | null),
    maximum_return_travel_cost_gbp: (row.maximum_return_travel_cost_gbp as number | null) ?? null,
    travel_cost_limit_is_fixed: intToBool(row.travel_cost_limit_is_fixed as number | null),
    minimum_hourly_pay_gbp: (row.minimum_hourly_pay_gbp as number | null) ?? null,
    minimum_pay_is_fixed: intToBool(row.minimum_pay_is_fixed as number | null),
    education: parseJsonSafe(row.education_json as string, { qualification: null, country: null }),
    work_history: parseJsonSafe(row.work_history_json as string, []),
    skills: parseJsonSafe<string[]>(row.skills_json as string, []),
    transferable_skills: parseJsonSafe<string[]>(row.transferable_skills_json as string, []),
    volunteering_experience: parseJsonSafe(row.volunteering_experience_json as string, []),
    english_for_work: (row.english_for_work as string | null) ?? null,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
  };
}

function mapVacancyRow(row: Record<string, unknown>): Vacancy {
  return {
    vacancy_id: String(row.vacancy_id),
    data_origin: row.data_origin as DataOrigin,
    source_provider: (row.source_provider as string | null) ?? null,
    external_id: (row.external_id as string | null) ?? null,
    status: (row.status as string | null) ?? null,
    publication_status: (row.publication_status as VacancyPublicationStatus) ?? 'sample',
    employer: (row.employer as string | null) ?? null,
    title: String(row.title),
    sector: (row.sector as string | null) ?? null,
    area: (row.area as string | null) ?? null,
    location: (row.location as string | null) ?? null,
    postcode_district: (row.postcode_district as string | null) ?? null,
    contract_type: (row.contract_type as string | null) ?? null,
    working_days: row.working_days_json
      ? parseJsonSafe<string[] | null>(row.working_days_json as string, null)
      : null,
    shift_start: (row.shift_start as string | null) ?? null,
    shift_end: (row.shift_end as string | null) ?? null,
    weekly_hours: (row.weekly_hours as number | null) ?? null,
    full_time_reference_hours: (row.full_time_reference_hours as number | null) ?? null,
    advertised_hourly_pay_gbp: (row.advertised_hourly_pay_gbp as number | null) ?? null,
    advertised_annual_pay_gbp: (row.advertised_annual_pay_gbp as number | null) ?? null,
    annual_pay_basis: (row.annual_pay_basis as string | null) ?? null,
    pay_is_fixed: intToBool(row.pay_is_fixed as number | null),
    minimum_relevant_years: (row.minimum_relevant_years as number | null) ?? null,
    essential_skills: parseJsonSafe<string[]>(row.essential_skills_json as string, []),
    desirable_skills: parseJsonSafe<string[]>(row.desirable_skills_json as string, []),
    essential_qualification: (row.essential_qualification as string | null) ?? null,
    english_requirement: (row.english_requirement as string | null) ?? null,
    source_label: (row.source_label as string | null) ?? null,
    source_notes: parseJsonSafe<string[]>(row.source_notes_json as string, []),
    source_url: (row.source_url as string | null) ?? null,
    application_url: (row.application_url as string | null) ?? null,
    posting_date: (row.posting_date as string | null) ?? null,
    expiry_date: (row.expiry_date as string | null) ?? null,
    last_checked_date: (row.last_checked_date as string | null) ?? null,
    missing_or_conflicting_info: parseJsonSafe<string[]>(
      row.missing_or_conflicting_info_json as string,
      []
    ),
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
  };
}

function mapCaseRow(row: Record<string, unknown>): AssessmentCaseRecord {
  return {
    case_id: String(row.case_id),
    data_origin: row.data_origin as DataOrigin,
    profile_id: String(row.profile_id),
    vacancy_id: String(row.vacancy_id),
    scenario: String(row.scenario),
    simulated_journey_minutes: (row.simulated_journey_minutes as number | null) ?? null,
    simulated_return_travel_cost_gbp: (row.simulated_return_travel_cost_gbp as number | null) ?? null,
    expected_primary_pathway: row.expected_primary_pathway as AssessmentCaseRecord['expected_primary_pathway'],
    expected_findings: parseJsonSafe<string[]>(row.expected_findings_json as string, []),
    actual_result: row.actual_result_json
      ? parseJsonSafe<CJSEAssessmentOutput | null>(row.actual_result_json as string, null)
      : null,
  };
}

function mapOrgRow(row: Record<string, unknown>): OrganisationRegisterEntry {
  return {
    organisation_id: String(row.organisation_id),
    name: String(row.name),
    type: row.type as OrganisationRegisterEntry['type'],
    website: (row.website as string | null) ?? null,
    evidence_status: String(row.evidence_status),
    visibility: row.visibility as OrganisationRegisterEntry['visibility'],
    contact_or_branch: (row.contact_or_branch as string | null) ?? null,
    contact_date: (row.contact_date as string | null) ?? null,
    evidence_reference: (row.evidence_reference as string | null) ?? null,
    agreed_scope: (row.agreed_scope as string | null) ?? null,
    public_display_permission: Number(row.public_display_permission) === 1,
    next_action: (row.next_action as string | null) ?? null,
    employer_vacancy_activity: (row.employer_vacancy_activity as string | null) ?? null,
    community_referral_activity: (row.community_referral_activity as string | null) ?? null,
    approved_public_name: (row.approved_public_name as string | null) ?? null,
    approved_public_logo_url: (row.approved_public_logo_url as string | null) ?? null,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
  };
}

export function upsertApplicantProfile(profile: ApplicantProfile): 'inserted' | 'updated' {
  const db = getDb();
  const now = new Date().toISOString();
  const existing = db
    .prepare('SELECT profile_id FROM applicant_profiles WHERE profile_id = ?')
    .get(profile.profile_id);

  db.prepare(`
    INSERT INTO applicant_profiles (
      profile_id, data_origin, display_name, demo_ethnic_background,
      creation_method, cv_extracted_fields_json, confirmed_by_applicant,
      area, postcode_district,
      availability_days_json, availability_start, availability_end,
      availability_is_fixed, availability_note,
      maximum_commute_minutes, commute_limit_is_fixed,
      maximum_return_travel_cost_gbp, travel_cost_limit_is_fixed,
      minimum_hourly_pay_gbp, minimum_pay_is_fixed,
      education_json, work_history_json, skills_json,
      transferable_skills_json, volunteering_experience_json,
      english_for_work, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?,
      ?, ?, ?,
      ?, ?,
      ?, ?,
      ?, ?,
      ?, ?,
      ?, ?, ?,
      ?, ?,
      ?, ?, ?
    )
    ON CONFLICT(profile_id) DO UPDATE SET
      data_origin = excluded.data_origin,
      display_name = excluded.display_name,
      demo_ethnic_background = excluded.demo_ethnic_background,
      creation_method = excluded.creation_method,
      cv_extracted_fields_json = excluded.cv_extracted_fields_json,
      confirmed_by_applicant = excluded.confirmed_by_applicant,
      area = excluded.area,
      postcode_district = excluded.postcode_district,
      availability_days_json = excluded.availability_days_json,
      availability_start = excluded.availability_start,
      availability_end = excluded.availability_end,
      availability_is_fixed = excluded.availability_is_fixed,
      availability_note = excluded.availability_note,
      maximum_commute_minutes = excluded.maximum_commute_minutes,
      commute_limit_is_fixed = excluded.commute_limit_is_fixed,
      maximum_return_travel_cost_gbp = excluded.maximum_return_travel_cost_gbp,
      travel_cost_limit_is_fixed = excluded.travel_cost_limit_is_fixed,
      minimum_hourly_pay_gbp = excluded.minimum_hourly_pay_gbp,
      minimum_pay_is_fixed = excluded.minimum_pay_is_fixed,
      education_json = excluded.education_json,
      work_history_json = excluded.work_history_json,
      skills_json = excluded.skills_json,
      transferable_skills_json = excluded.transferable_skills_json,
      volunteering_experience_json = excluded.volunteering_experience_json,
      english_for_work = excluded.english_for_work,
      updated_at = excluded.updated_at
  `).run(
    profile.profile_id,
    profile.data_origin,
    profile.display_name ?? null,
    profile.demo_ethnic_background ?? null,
    profile.creation_method ?? 'guided_questions',
    JSON.stringify(profile.cv_extracted_fields ?? []),
    profile.confirmed_by_applicant === false ? 0 : 1,
    profile.area ?? null,
    profile.postcode_district ?? null,
    JSON.stringify(profile.availability?.days ?? []),
    profile.availability?.start ?? null,
    profile.availability?.end ?? null,
    boolToInt(profile.availability_is_fixed),
    profile.availability_note ?? null,
    profile.maximum_commute_minutes ?? null,
    boolToInt(profile.commute_limit_is_fixed),
    profile.maximum_return_travel_cost_gbp ?? null,
    boolToInt(profile.travel_cost_limit_is_fixed),
    profile.minimum_hourly_pay_gbp ?? null,
    boolToInt(profile.minimum_pay_is_fixed),
    JSON.stringify(profile.education ?? { qualification: null, country: null }),
    JSON.stringify(profile.work_history ?? []),
    JSON.stringify(profile.skills ?? []),
    JSON.stringify(profile.transferable_skills ?? []),
    JSON.stringify(profile.volunteering_experience ?? []),
    profile.english_for_work ?? null,
    profile.created_at ?? now,
    now
  );

  return existing ? 'updated' : 'inserted';
}

export function getApplicantProfileById(profileId: string): ApplicantProfile | null {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM applicant_profiles WHERE profile_id = ?')
    .get(profileId) as Record<string, unknown> | undefined;
  return row ? mapProfileRow(row) : null;
}

export function listApplicantProfiles(origin?: DataOrigin): ApplicantProfile[] {
  const db = getDb();
  const rows = origin
    ? (db
        .prepare('SELECT * FROM applicant_profiles WHERE data_origin = ? ORDER BY profile_id ASC')
        .all(origin) as Record<string, unknown>[])
    : (db
        .prepare('SELECT * FROM applicant_profiles ORDER BY profile_id ASC')
        .all() as Record<string, unknown>[]);
  return rows.map(mapProfileRow);
}

export function upsertVacancy(vacancy: Vacancy): 'inserted' | 'updated' {
  const db = getDb();
  const now = new Date().toISOString();
  const existing = db
    .prepare('SELECT vacancy_id FROM vacancies WHERE vacancy_id = ?')
    .get(vacancy.vacancy_id);

  db.prepare(`
    INSERT INTO vacancies (
      vacancy_id, data_origin, source_provider, external_id, status, publication_status,
      employer, title, sector, area, location, postcode_district, contract_type,
      working_days_json, shift_start, shift_end, weekly_hours, full_time_reference_hours,
      advertised_hourly_pay_gbp, advertised_annual_pay_gbp, annual_pay_basis, pay_is_fixed,
      minimum_relevant_years, essential_skills_json, desirable_skills_json,
      essential_qualification, english_requirement,
      source_label, source_notes_json, source_url, application_url,
      posting_date, expiry_date, last_checked_date, missing_or_conflicting_info_json,
      created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?
    )
    ON CONFLICT(vacancy_id) DO UPDATE SET
      data_origin = excluded.data_origin,
      source_provider = excluded.source_provider,
      external_id = excluded.external_id,
      status = excluded.status,
      publication_status = excluded.publication_status,
      employer = excluded.employer,
      title = excluded.title,
      sector = excluded.sector,
      area = excluded.area,
      location = excluded.location,
      postcode_district = excluded.postcode_district,
      contract_type = excluded.contract_type,
      working_days_json = excluded.working_days_json,
      shift_start = excluded.shift_start,
      shift_end = excluded.shift_end,
      weekly_hours = excluded.weekly_hours,
      full_time_reference_hours = excluded.full_time_reference_hours,
      advertised_hourly_pay_gbp = excluded.advertised_hourly_pay_gbp,
      advertised_annual_pay_gbp = excluded.advertised_annual_pay_gbp,
      annual_pay_basis = excluded.annual_pay_basis,
      pay_is_fixed = excluded.pay_is_fixed,
      minimum_relevant_years = excluded.minimum_relevant_years,
      essential_skills_json = excluded.essential_skills_json,
      desirable_skills_json = excluded.desirable_skills_json,
      essential_qualification = excluded.essential_qualification,
      english_requirement = excluded.english_requirement,
      source_label = excluded.source_label,
      source_notes_json = excluded.source_notes_json,
      source_url = excluded.source_url,
      application_url = excluded.application_url,
      posting_date = excluded.posting_date,
      expiry_date = excluded.expiry_date,
      last_checked_date = excluded.last_checked_date,
      missing_or_conflicting_info_json = excluded.missing_or_conflicting_info_json,
      updated_at = excluded.updated_at
  `).run(
    vacancy.vacancy_id,
    vacancy.data_origin,
    vacancy.source_provider ?? null,
    vacancy.external_id ?? null,
    vacancy.status ?? null,
    vacancy.publication_status ?? 'sample',
    vacancy.employer ?? null,
    vacancy.title,
    vacancy.sector ?? null,
    vacancy.area ?? null,
    vacancy.location ?? vacancy.area ?? null,
    vacancy.postcode_district ?? null,
    vacancy.contract_type ?? null,
    vacancy.working_days === null ? null : JSON.stringify(vacancy.working_days),
    vacancy.shift_start ?? null,
    vacancy.shift_end ?? null,
    vacancy.weekly_hours ?? null,
    vacancy.full_time_reference_hours ?? null,
    vacancy.advertised_hourly_pay_gbp ?? null,
    vacancy.advertised_annual_pay_gbp ?? null,
    vacancy.annual_pay_basis ?? null,
    boolToInt(vacancy.pay_is_fixed),
    vacancy.minimum_relevant_years ?? null,
    JSON.stringify(vacancy.essential_skills ?? []),
    JSON.stringify(vacancy.desirable_skills ?? []),
    vacancy.essential_qualification ?? null,
    vacancy.english_requirement ?? null,
    vacancy.source_label ?? null,
    JSON.stringify(vacancy.source_notes ?? []),
    sanitizeExternalUrl(vacancy.source_url),
    sanitizeExternalUrl(vacancy.application_url),
    vacancy.posting_date ?? null,
    vacancy.expiry_date ?? null,
    vacancy.last_checked_date ?? null,
    JSON.stringify(vacancy.missing_or_conflicting_info ?? []),
    vacancy.created_at ?? now,
    now
  );

  return existing ? 'updated' : 'inserted';
}

export function getVacancyById(vacancyId: string): Vacancy | null {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM vacancies WHERE vacancy_id = ?')
    .get(vacancyId) as Record<string, unknown> | undefined;
  return row ? mapVacancyRow(row) : null;
}

export function listVacancies(options?: {
  origin?: DataOrigin;
  excludeDemo?: boolean;
}): Vacancy[] {
  const db = getDb();
  let rows: Record<string, unknown>[];
  if (options?.origin) {
    rows = db
      .prepare('SELECT * FROM vacancies WHERE data_origin = ? ORDER BY vacancy_id ASC')
      .all(options.origin) as Record<string, unknown>[];
  } else if (options?.excludeDemo) {
    rows = db
      .prepare("SELECT * FROM vacancies WHERE data_origin != 'synthetic_demo' ORDER BY vacancy_id ASC")
      .all() as Record<string, unknown>[];
  } else {
    rows = db
      .prepare('SELECT * FROM vacancies ORDER BY vacancy_id ASC')
      .all() as Record<string, unknown>[];
  }
  return rows.map(mapVacancyRow);
}

export function upsertAssessmentCase(item: AssessmentCaseRecord): 'inserted' | 'updated' {
  const db = getDb();
  const now = new Date().toISOString();
  const existing = db
    .prepare('SELECT case_id FROM assessment_cases WHERE case_id = ?')
    .get(item.case_id);

  // Preserve actual_result as NULL on import; only update metadata if already present.
  db.prepare(`
    INSERT INTO assessment_cases (
      case_id, data_origin, profile_id, vacancy_id, scenario,
      simulated_journey_minutes, simulated_return_travel_cost_gbp,
      expected_primary_pathway, expected_findings_json,
      actual_result_json, actual_assessment_id, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?)
    ON CONFLICT(case_id) DO UPDATE SET
      data_origin = excluded.data_origin,
      profile_id = excluded.profile_id,
      vacancy_id = excluded.vacancy_id,
      scenario = excluded.scenario,
      simulated_journey_minutes = excluded.simulated_journey_minutes,
      simulated_return_travel_cost_gbp = excluded.simulated_return_travel_cost_gbp,
      expected_primary_pathway = excluded.expected_primary_pathway,
      expected_findings_json = excluded.expected_findings_json,
      updated_at = excluded.updated_at
  `).run(
    item.case_id,
    item.data_origin,
    item.profile_id,
    item.vacancy_id,
    item.scenario,
    item.simulated_journey_minutes ?? null,
    item.simulated_return_travel_cost_gbp ?? null,
    item.expected_primary_pathway,
    JSON.stringify(item.expected_findings ?? []),
    now,
    now
  );

  return existing ? 'updated' : 'inserted';
}

export function listAssessmentCases(origin?: DataOrigin): AssessmentCaseRecord[] {
  const db = getDb();
  const rows = origin
    ? (db
        .prepare('SELECT * FROM assessment_cases WHERE data_origin = ? ORDER BY case_id ASC')
        .all(origin) as Record<string, unknown>[])
    : (db
        .prepare('SELECT * FROM assessment_cases ORDER BY case_id ASC')
        .all() as Record<string, unknown>[]);
  return rows.map(mapCaseRow);
}

export function getAssessmentCaseById(caseId: string): AssessmentCaseRecord | null {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM assessment_cases WHERE case_id = ?')
    .get(caseId) as Record<string, unknown> | undefined;
  return row ? mapCaseRow(row) : null;
}

/**
 * Inserts an immutable historical assessment snapshot into assessment_runs.
 * Never overwrites prior assessments when inputs change.
 */
export function saveAssessmentRun(
  output: CJSEAssessmentOutput,
  caseId?: string | null
): CJSEAssessmentOutput {
  const db = getDb();
  db.exec('BEGIN');
  try {
    db.prepare(`
      INSERT INTO assessment_runs (
        assessment_id, case_id, profile_id, vacancy_id, data_origin,
        assessed_at, engine_version, ruleset_version,
        overall_score, primary_readiness_pathway,
        input_snapshot_json, output_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      output.assessment_id,
      caseId ?? null,
      output.profile_id,
      output.vacancy_id,
      output.data_origin,
      output.assessed_at,
      output.engine_version,
      output.ruleset_version,
      output.overall_score,
      output.primary_readiness_pathway,
      JSON.stringify(output.input_snapshot),
      JSON.stringify(output)
    );

    if (caseId) {
      db.prepare(`
        UPDATE assessment_cases
        SET actual_result_json = ?, actual_assessment_id = ?, updated_at = ?
        WHERE case_id = ?
      `).run(JSON.stringify(output), output.assessment_id, output.assessed_at, caseId);
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return output;
}

export function listAssessmentHistory(options?: {
  profileId?: string;
  vacancyId?: string;
  caseId?: string;
}): CJSEAssessmentOutput[] {
  const db = getDb();
  let rows: Array<{ output_json: string }>;

  if (options?.profileId && options?.vacancyId) {
    rows = db
      .prepare(
        'SELECT output_json FROM assessment_runs WHERE profile_id = ? AND vacancy_id = ? ORDER BY assessed_at ASC, rowid ASC'
      )
      .all(options.profileId, options.vacancyId) as Array<{ output_json: string }>;
  } else if (options?.profileId) {
    rows = db
      .prepare(
        'SELECT output_json FROM assessment_runs WHERE profile_id = ? ORDER BY assessed_at DESC, rowid DESC'
      )
      .all(options.profileId) as Array<{ output_json: string }>;
  } else if (options?.caseId) {
    rows = db
      .prepare(
        'SELECT output_json FROM assessment_runs WHERE case_id = ? ORDER BY assessed_at DESC, rowid DESC'
      )
      .all(options.caseId) as Array<{ output_json: string }>;
  } else {
    rows = db
      .prepare('SELECT output_json FROM assessment_runs ORDER BY assessed_at DESC, rowid DESC LIMIT 500')
      .all() as Array<{ output_json: string }>;
  }

  return rows.map((r) => JSON.parse(r.output_json) as CJSEAssessmentOutput);
}

export function upsertOrganisationRegister(
  org: OrganisationRegisterEntry
): 'inserted' | 'updated' {
  const db = getDb();
  const now = new Date().toISOString();
  const existing = db
    .prepare('SELECT organisation_id FROM organisation_register WHERE organisation_id = ?')
    .get(org.organisation_id);

  db.prepare(`
    INSERT INTO organisation_register (
      organisation_id, name, type, website, evidence_status, visibility,
      contact_or_branch, contact_date, evidence_reference, agreed_scope,
      public_display_permission, next_action,
      employer_vacancy_activity, community_referral_activity,
      approved_public_name, approved_public_logo_url,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(organisation_id) DO UPDATE SET
      name = excluded.name,
      type = excluded.type,
      website = excluded.website,
      evidence_status = excluded.evidence_status,
      visibility = excluded.visibility,
      contact_or_branch = COALESCE(excluded.contact_or_branch, organisation_register.contact_or_branch),
      contact_date = COALESCE(excluded.contact_date, organisation_register.contact_date),
      evidence_reference = COALESCE(excluded.evidence_reference, organisation_register.evidence_reference),
      agreed_scope = COALESCE(excluded.agreed_scope, organisation_register.agreed_scope),
      public_display_permission = excluded.public_display_permission,
      next_action = COALESCE(excluded.next_action, organisation_register.next_action),
      employer_vacancy_activity = COALESCE(excluded.employer_vacancy_activity, organisation_register.employer_vacancy_activity),
      community_referral_activity = COALESCE(excluded.community_referral_activity, organisation_register.community_referral_activity),
      updated_at = excluded.updated_at
  `).run(
    org.organisation_id,
    org.name,
    org.type,
    sanitizeExternalUrl(org.website),
    org.evidence_status,
    org.visibility,
    org.contact_or_branch ?? null,
    org.contact_date ?? null,
    org.evidence_reference ?? null,
    org.agreed_scope ?? null,
    org.public_display_permission ? 1 : 0,
    org.next_action ?? null,
    org.employer_vacancy_activity ?? null,
    org.community_referral_activity ?? null,
    org.approved_public_name ?? null,
    sanitizeExternalUrl(org.approved_public_logo_url),
    org.created_at ?? now,
    now
  );

  return existing ? 'updated' : 'inserted';
}

export function listStaffOrganisationRegister(): OrganisationRegisterEntry[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM organisation_register ORDER BY organisation_id ASC')
    .all() as Record<string, unknown>[];
  return rows.map(mapOrgRow);
}

export function listPublicOrganisations(): OrganisationRegisterEntry[] {
  return filterPublicOrganisations(listStaffOrganisationRegister());
}

export function saveImportLog(summary: ImportSummary): void {
  const db = getDb();
  db.prepare(`
    INSERT INTO import_logs (import_id, imported_at, source_file, schema_version, summary_json)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    summary.import_id,
    summary.imported_at,
    summary.source_file,
    summary.schema_version,
    JSON.stringify(summary)
  );
}

export function getLatestImportLog(): ImportSummary | null {
  const db = getDb();
  const row = db
    .prepare('SELECT summary_json FROM import_logs ORDER BY imported_at DESC LIMIT 1')
    .get() as { summary_json: string } | undefined;
  return row ? (JSON.parse(row.summary_json) as ImportSummary) : null;
}

/**
 * Production analytics query explicitly isolated from synthetic_demo and authorised_research records.
 */
export function getProductionAnalyticsSummary(): {
  live_profiles_count: number;
  live_vacancies_count: number;
  live_assessments_count: number;
  synthetic_demo_excluded: true;
} {
  const db = getDb();
  const allProfiles = listApplicantProfiles();
  const allVacancies = listVacancies();
  const liveRuns = db
    .prepare("SELECT COUNT(*) AS cnt FROM assessment_runs WHERE data_origin = 'live_user'")
    .get() as { cnt: number };

  return {
    live_profiles_count: filterLiveProductionRecords(allProfiles).length,
    live_vacancies_count: filterLiveProductionRecords(allVacancies).length,
    live_assessments_count: liveRuns.cnt,
    synthetic_demo_excluded: true,
  };
}
