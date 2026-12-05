import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { getDb } from './db';
import { isValidDataOrigin } from './isolation';
import {
  saveImportLog,
  upsertApplicantProfile,
  upsertAssessmentCase,
  upsertOrganisationRegister,
  upsertVacancy,
} from './repositories';
import type {
  ApplicantProfile,
  AssessmentCaseRecord,
  ImportEntityCount,
  ImportSummary,
  OrganisationRegisterEntry,
  Vacancy,
} from '@/lib/types';

export const DEFAULT_DEMO_DATASET_PATH = path.join(
  process.cwd(),
  'public',
  'assets',
  'aistudio',
  'WorkCircle_Demo_Data_590c354c.json'
);

interface RawDemoDataset {
  schema_version?: string;
  profiles?: Array<Record<string, unknown>>;
  vacancies?: Array<Record<string, unknown>>;
  assessment_cases?: Array<Record<string, unknown>>;
  organisation_register?: Array<Record<string, unknown>>;
}

function emptyCounts(): ImportEntityCount {
  return { received: 0, inserted: 0, updated: 0, invalid: 0, failed: 0 };
}

function addTotals(target: ImportEntityCount, part: ImportEntityCount): void {
  target.received += part.received;
  target.inserted += part.inserted;
  target.updated += part.updated;
  target.invalid += part.invalid;
  target.failed += part.failed;
}

export function importDemoDatasetFromFile(filePath = DEFAULT_DEMO_DATASET_PATH): ImportSummary {
  const resolvedPath = path.resolve(filePath);
  if (!fs.existsSync(resolvedPath)) {
    throw new Error(`Demo dataset not found at ${resolvedPath}`);
  }

  const rawText = fs.readFileSync(resolvedPath, 'utf8');
  const parsed = JSON.parse(rawText) as RawDemoDataset;

  const db = getDb();
  const importedAt = new Date().toISOString();
  const importId = `imp_${importedAt.replace(/[:.]/g, '-')}_${crypto.randomBytes(3).toString('hex')}`;
  const errors: string[] = [];

  const profileCounts = emptyCounts();
  const vacancyCounts = emptyCounts();
  const caseCounts = emptyCounts();
  const orgCounts = emptyCounts();
  const ethnicDistribution: Record<string, number> = {};

  const seenProfileIds = new Set<string>();
  const seenVacancyIds = new Set<string>();
  const seenCaseIds = new Set<string>();
  const seenOrgIds = new Set<string>();

  const validProfileIds = new Set<string>();
  const validVacancyIds = new Set<string>();

  const rawProfiles = Array.isArray(parsed.profiles) ? parsed.profiles : [];
  const rawVacancies = Array.isArray(parsed.vacancies) ? parsed.vacancies : [];
  const rawCases = Array.isArray(parsed.assessment_cases) ? parsed.assessment_cases : [];
  const rawOrgs = Array.isArray(parsed.organisation_register) ? parsed.organisation_register : [];

  profileCounts.received = rawProfiles.length;
  vacancyCounts.received = rawVacancies.length;
  caseCounts.received = rawCases.length;
  orgCounts.received = rawOrgs.length;

  db.exec('BEGIN');
  try {
    // 1. Profiles
    for (const raw of rawProfiles) {
      const id = typeof raw.profile_id === 'string' ? raw.profile_id.trim() : '';
      if (!id || !isValidDataOrigin(raw.data_origin)) {
        profileCounts.invalid++;
        errors.push(`Invalid profile record: ${id || '<missing profile_id>'}`);
        continue;
      }
      if (seenProfileIds.has(id)) {
        profileCounts.invalid++;
        errors.push(`Duplicate profile_id in import payload: ${id}`);
        continue;
      }
      seenProfileIds.add(id);

      const ethnic =
        typeof raw.demo_ethnic_background === 'string'
          ? raw.demo_ethnic_background
          : 'Unspecified';
      ethnicDistribution[ethnic] = (ethnicDistribution[ethnic] || 0) + 1;

      try {
        const rawEdu = (raw.education ?? {}) as Record<string, unknown>;
        const rawAvail = (raw.availability ?? {}) as Record<string, unknown>;

        const profile: ApplicantProfile = {
          profile_id: id,
          data_origin: raw.data_origin,
          display_name: typeof raw.display_name === 'string' ? raw.display_name : null,
          demo_ethnic_background:
            typeof raw.demo_ethnic_background === 'string' ? raw.demo_ethnic_background : null,
          creation_method: 'guided_questions',
          confirmed_by_applicant: true,
          area: typeof raw.area === 'string' ? raw.area : null,
          postcode_district: typeof raw.postcode_district === 'string' ? raw.postcode_district : null,
          availability: {
            days: Array.isArray(rawAvail.days) ? rawAvail.days.map(String) : [],
            start: typeof rawAvail.start === 'string' ? rawAvail.start : null,
            end: typeof rawAvail.end === 'string' ? rawAvail.end : null,
          },
          availability_is_fixed:
            typeof raw.availability_is_fixed === 'boolean' ? raw.availability_is_fixed : null,
          availability_note:
            typeof raw.availability_note === 'string' ? raw.availability_note : null,
          maximum_commute_minutes:
            typeof raw.maximum_commute_minutes === 'number' ? raw.maximum_commute_minutes : null,
          commute_limit_is_fixed:
            typeof raw.commute_limit_is_fixed === 'boolean' ? raw.commute_limit_is_fixed : null,
          maximum_return_travel_cost_gbp:
            typeof raw.maximum_return_travel_cost_gbp === 'number'
              ? raw.maximum_return_travel_cost_gbp
              : null,
          travel_cost_limit_is_fixed:
            typeof raw.travel_cost_limit_is_fixed === 'boolean'
              ? raw.travel_cost_limit_is_fixed
              : null,
          minimum_hourly_pay_gbp:
            typeof raw.minimum_hourly_pay_gbp === 'number' ? raw.minimum_hourly_pay_gbp : null,
          minimum_pay_is_fixed:
            typeof raw.minimum_pay_is_fixed === 'boolean' ? raw.minimum_pay_is_fixed : null,
          education: {
            qualification:
              typeof rawEdu.qualification === 'string' ? rawEdu.qualification : null,
            country: typeof rawEdu.country === 'string' ? rawEdu.country : null,
            ...(Object.prototype.hasOwnProperty.call(rawEdu, 'acceptance_for_this_role')
              ? {
                  acceptance_for_this_role: rawEdu.acceptance_for_this_role as
                    | boolean
                    | string
                    | null,
                }
              : {}),
          },
          work_history: Array.isArray(raw.work_history)
            ? raw.work_history.map((w) => {
                const item = w as Record<string, unknown>;
                return {
                  role: String(item.role ?? ''),
                  relevant_years: Number(item.relevant_years ?? 0),
                  country: String(item.country ?? ''),
                };
              })
            : [],
          skills: Array.isArray(raw.skills) ? raw.skills.map(String) : [],
          english_for_work:
            typeof raw.english_for_work === 'string' ? raw.english_for_work : null,
        };

        const outcome = upsertApplicantProfile(profile);
        profileCounts[outcome]++;
        validProfileIds.add(id);
      } catch (err) {
        profileCounts.failed++;
        errors.push(`Failed profile ${id}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    // 2. Vacancies
    for (const raw of rawVacancies) {
      const id = typeof raw.vacancy_id === 'string' ? raw.vacancy_id.trim() : '';
      const title = typeof raw.title === 'string' ? raw.title.trim() : '';
      if (!id || !title || !isValidDataOrigin(raw.data_origin)) {
        vacancyCounts.invalid++;
        errors.push(`Invalid vacancy record: ${id || '<missing vacancy_id>'}`);
        continue;
      }
      if (seenVacancyIds.has(id)) {
        vacancyCounts.invalid++;
        errors.push(`Duplicate vacancy_id in import payload: ${id}`);
        continue;
      }
      seenVacancyIds.add(id);

      try {
        const missingOrConflicting: string[] = [];
        if (raw.working_days == null || raw.shift_start == null || raw.shift_end == null) {
          missingOrConflicting.push('working_days_or_shift_window_unspecified');
        }
        if (raw.advertised_hourly_pay_gbp == null && raw.advertised_annual_pay_gbp != null) {
          missingOrConflicting.push('hourly_pay_uncalculated_missing_full_time_reference_hours');
        }

        const vacancy: Vacancy = {
          vacancy_id: id,
          data_origin: raw.data_origin,
          source_provider: typeof raw.source_provider === 'string' ? raw.source_provider : null,
          external_id: typeof raw.external_id === 'string' ? raw.external_id : null,
          status: typeof raw.status === 'string' ? raw.status : null,
          publication_status: raw.data_origin === 'synthetic_demo' ? 'sample' : 'draft',
          employer: typeof raw.employer === 'string' ? raw.employer : null,
          title,
          sector: typeof raw.sector === 'string' ? raw.sector : null,
          area: typeof raw.area === 'string' ? raw.area : null,
          location: typeof raw.location === 'string' ? raw.location : typeof raw.area === 'string' ? raw.area : null,
          postcode_district:
            typeof raw.postcode_district === 'string' ? raw.postcode_district : null,
          contract_type: typeof raw.contract_type === 'string' ? raw.contract_type : null,
          working_days: Array.isArray(raw.working_days) ? raw.working_days.map(String) : null,
          shift_start: typeof raw.shift_start === 'string' ? raw.shift_start : null,
          shift_end: typeof raw.shift_end === 'string' ? raw.shift_end : null,
          weekly_hours: typeof raw.weekly_hours === 'number' ? raw.weekly_hours : null,
          full_time_reference_hours:
            typeof raw.full_time_reference_hours === 'number'
              ? raw.full_time_reference_hours
              : null,
          advertised_hourly_pay_gbp:
            typeof raw.advertised_hourly_pay_gbp === 'number'
              ? raw.advertised_hourly_pay_gbp
              : null,
          advertised_annual_pay_gbp:
            typeof raw.advertised_annual_pay_gbp === 'number'
              ? raw.advertised_annual_pay_gbp
              : null,
          annual_pay_basis:
            typeof raw.annual_pay_basis === 'string' ? raw.annual_pay_basis : null,
          pay_is_fixed: typeof raw.pay_is_fixed === 'boolean' ? raw.pay_is_fixed : null,
          minimum_relevant_years:
            typeof raw.minimum_relevant_years === 'number' ? raw.minimum_relevant_years : null,
          essential_skills: Array.isArray(raw.essential_skills)
            ? raw.essential_skills.map(String)
            : [],
          desirable_skills: Array.isArray(raw.desirable_skills)
            ? raw.desirable_skills.map(String)
            : [],
          essential_qualification:
            typeof raw.essential_qualification === 'string' ? raw.essential_qualification : null,
          english_requirement:
            typeof raw.english_requirement === 'string' ? raw.english_requirement : null,
          source_label: typeof raw.source_label === 'string' ? raw.source_label : null,
          source_notes: Array.isArray(raw.source_notes) ? raw.source_notes.map(String) : [],
          source_url: typeof raw.source_url === 'string' ? raw.source_url : null,
          application_url: typeof raw.application_url === 'string' ? raw.application_url : null,
          posting_date: typeof raw.posting_date === 'string' ? raw.posting_date : null,
          expiry_date: typeof raw.expiry_date === 'string' ? raw.expiry_date : null,
          last_checked_date:
            typeof raw.last_checked_date === 'string' ? raw.last_checked_date : null,
          missing_or_conflicting_info: missingOrConflicting,
        };

        const outcome = upsertVacancy(vacancy);
        vacancyCounts[outcome]++;
        validVacancyIds.add(id);
      } catch (err) {
        vacancyCounts.failed++;
        errors.push(`Failed vacancy ${id}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    // 3. Assessment Cases (validate broken references & enforce actual_result: null)
    for (const raw of rawCases) {
      const id = typeof raw.case_id === 'string' ? raw.case_id.trim() : '';
      const profileId = typeof raw.profile_id === 'string' ? raw.profile_id.trim() : '';
      const vacancyId = typeof raw.vacancy_id === 'string' ? raw.vacancy_id.trim() : '';

      if (!id || !profileId || !vacancyId || !isValidDataOrigin(raw.data_origin)) {
        caseCounts.invalid++;
        errors.push(`Invalid assessment case: ${id || '<missing case_id>'}`);
        continue;
      }
      if (seenCaseIds.has(id)) {
        caseCounts.invalid++;
        errors.push(`Duplicate case_id in import payload: ${id}`);
        continue;
      }
      seenCaseIds.add(id);

      if (!validProfileIds.has(profileId) || !validVacancyIds.has(vacancyId)) {
        caseCounts.invalid++;
        errors.push(
          `Broken reference on case ${id}: profile=${profileId} (ok=${validProfileIds.has(
            profileId
          )}), vacancy=${vacancyId} (ok=${validVacancyIds.has(vacancyId)})`
        );
        continue;
      }

      if (raw.actual_result !== null && raw.actual_result !== undefined) {
        caseCounts.invalid++;
        errors.push(`Case ${id} supplied non-null actual_result in demo import`);
        continue;
      }

      try {
        const record: AssessmentCaseRecord = {
          case_id: id,
          data_origin: raw.data_origin,
          profile_id: profileId,
          vacancy_id: vacancyId,
          scenario: typeof raw.scenario === 'string' ? raw.scenario : 'Unspecified',
          simulated_journey_minutes:
            typeof raw.simulated_journey_minutes === 'number'
              ? raw.simulated_journey_minutes
              : null,
          simulated_return_travel_cost_gbp:
            typeof raw.simulated_return_travel_cost_gbp === 'number'
              ? raw.simulated_return_travel_cost_gbp
              : null,
          expected_primary_pathway:
            raw.expected_primary_pathway as AssessmentCaseRecord['expected_primary_pathway'],
          expected_findings: Array.isArray(raw.expected_findings)
            ? raw.expected_findings.map(String)
            : [],
          actual_result: null,
        };

        const outcome = upsertAssessmentCase(record);
        caseCounts[outcome]++;
      } catch (err) {
        caseCounts.failed++;
        errors.push(`Failed case ${id}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    // 4. Tentative Organisation Register (strictly staff_only on import)
    for (const raw of rawOrgs) {
      const id = typeof raw.organisation_id === 'string' ? raw.organisation_id.trim() : '';
      const name = typeof raw.name === 'string' ? raw.name.trim() : '';
      const orgType = raw.type;
      if (
        !id ||
        !name ||
        (orgType !== 'employer' && orgType !== 'community organisation')
      ) {
        orgCounts.invalid++;
        errors.push(`Invalid organisation_register record: ${id || '<missing organisation_id>'}`);
        continue;
      }
      if (seenOrgIds.has(id)) {
        orgCounts.invalid++;
        errors.push(`Duplicate organisation_id in import payload: ${id}`);
        continue;
      }
      seenOrgIds.add(id);

      try {
        const entry: OrganisationRegisterEntry = {
          organisation_id: id,
          name,
          type: orgType,
          website: typeof raw.website === 'string' ? raw.website : null,
          evidence_status:
            typeof raw.evidence_status === 'string'
              ? raw.evidence_status
              : 'Pending evidence match',
          visibility: 'staff_only',
          contact_or_branch:
            typeof raw.contact_or_branch === 'string' ? raw.contact_or_branch : null,
          contact_date: typeof raw.contact_date === 'string' ? raw.contact_date : null,
          evidence_reference:
            typeof raw.evidence_reference === 'string' ? raw.evidence_reference : null,
          agreed_scope: typeof raw.agreed_scope === 'string' ? raw.agreed_scope : null,
          public_display_permission: false,
          next_action:
            typeof raw.next_action === 'string'
              ? raw.next_action
              : 'Hafiza to link outreach evidence to confirmed organisation or branch.',
          employer_vacancy_activity:
            typeof raw.employer_vacancy_activity === 'string'
              ? raw.employer_vacancy_activity
              : null,
          community_referral_activity:
            typeof raw.community_referral_activity === 'string'
              ? raw.community_referral_activity
              : null,
          approved_public_name: null,
          approved_public_logo_url: null,
        };

        const outcome = upsertOrganisationRegister(entry);
        orgCounts[outcome]++;
      } catch (err) {
        orgCounts.failed++;
        errors.push(
          `Failed organisation ${id}: ${err instanceof Error ? err.message : String(err)}`
        );
      }
    }

    const totals = emptyCounts();
    addTotals(totals, profileCounts);
    addTotals(totals, vacancyCounts);
    addTotals(totals, caseCounts);
    addTotals(totals, orgCounts);

    const summary: ImportSummary = {
      import_id: importId,
      imported_at: importedAt,
      source_file: path.relative(process.cwd(), resolvedPath),
      schema_version: typeof parsed.schema_version === 'string' ? parsed.schema_version : '1.0',
      profiles: profileCounts,
      vacancies: vacancyCounts,
      assessment_cases: caseCounts,
      organisation_register: orgCounts,
      totals,
      ethnic_distribution_check: ethnicDistribution,
      errors,
    };

    saveImportLog(summary);
    db.exec('COMMIT');
    return summary;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
