import crypto from 'node:crypto';
import type {
  ApplicantProfile,
  DataOrigin,
  OrganisationRegisterEntry,
  ScoringApplicantProfile,
  Vacancy,
} from '@/lib/types';

export const ALLOWED_DATA_ORIGINS: readonly DataOrigin[] = [
  'synthetic_demo',
  'authorised_research',
  'live_user',
] as const;

export function isValidDataOrigin(value: unknown): value is DataOrigin {
  return typeof value === 'string' && ALLOWED_DATA_ORIGINS.includes(value as DataOrigin);
}

/**
 * Strips personal identity and demographic attributes before passing any profile
 * into the Contextual Job Suitability Engine (CJSE).
 * Guarantees that names and ethnic backgrounds never influence scoring or capability inference.
 */
export function sanitizeProfileForScoring(profile: ApplicantProfile): ScoringApplicantProfile {
  return {
    profile_id: profile.profile_id,
    data_origin: profile.data_origin,
    creation_method: profile.creation_method,
    cv_extracted_fields: profile.cv_extracted_fields ? [...profile.cv_extracted_fields] : undefined,
    confirmed_by_applicant: profile.confirmed_by_applicant,
    area: profile.area,
    postcode_district: profile.postcode_district,
    availability: {
      days: [...(profile.availability?.days ?? [])],
      start: profile.availability?.start ?? null,
      end: profile.availability?.end ?? null,
    },
    availability_is_fixed: profile.availability_is_fixed ?? null,
    availability_note: profile.availability_note ?? null,
    maximum_commute_minutes: profile.maximum_commute_minutes ?? null,
    commute_limit_is_fixed: profile.commute_limit_is_fixed ?? null,
    maximum_return_travel_cost_gbp: profile.maximum_return_travel_cost_gbp ?? null,
    travel_cost_limit_is_fixed: profile.travel_cost_limit_is_fixed ?? null,
    minimum_hourly_pay_gbp: profile.minimum_hourly_pay_gbp ?? null,
    minimum_pay_is_fixed: profile.minimum_pay_is_fixed ?? null,
    education: {
      qualification: profile.education?.qualification ?? null,
      country: profile.education?.country ?? null,
      acceptance_for_this_role: profile.education?.acceptance_for_this_role,
      qualification_acceptance_status: profile.education?.qualification_acceptance_status,
    },
    work_history: (profile.work_history ?? []).map((item) => ({
      role: item.role,
      relevant_years: item.relevant_years,
      country: item.country,
    })),
    skills: [...(profile.skills ?? [])],
    transferable_skills: profile.transferable_skills ? [...profile.transferable_skills] : undefined,
    volunteering_experience: profile.volunteering_experience
      ? profile.volunteering_experience.map((v) => ({
          role: v.role,
          years: v.years ?? null,
          country: v.country ?? null,
          skills: v.skills ? [...v.skills] : undefined,
        }))
      : undefined,
    english_for_work: profile.english_for_work ?? null,
  };
}

/**
 * Excludes synthetic_demo and authorised_research records from live production analytics.
 */
export function filterLiveProductionRecords<T extends { data_origin: DataOrigin }>(
  records: T[]
): T[] {
  return records.filter((record) => record.data_origin === 'live_user');
}

/**
 * Excludes staff-only organisation register records from any public-facing listing.
 */
export function filterPublicOrganisations(
  records: OrganisationRegisterEntry[]
): OrganisationRegisterEntry[] {
  return records.filter(
    (org) => org.visibility === 'approved_public' && org.public_display_permission === true
  );
}

/**
 * Formats a vacancy safely for public/staging search responses, keeping demo banners clear
 * and blocking direct apply links on synthetic demo records.
 */
export function sanitizeVacancyForDisplay(vacancy: Vacancy): Vacancy & {
  is_demo_vacancy: boolean;
  can_apply_directly: boolean;
} {
  const isDemo = vacancy.data_origin === 'synthetic_demo';
  return {
    ...vacancy,
    is_demo_vacancy: isDemo,
    can_apply_directly: !isDemo && vacancy.publication_status === 'published' && Boolean(vacancy.application_url),
  };
}

/**
 * Validates external URLs to allow only http: or https: schemes.
 */
export function sanitizeExternalUrl(url: string | null | undefined): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Constant-time staff key verification for staff-only routes (e.g. organisation register).
 * Fails closed when WORKCIRCLE_STAFF_KEY is unset.
 */
export function verifyStaffHeader(providedKey: string | null): boolean {
  const configuredKey = process.env.WORKCIRCLE_STAFF_KEY?.trim();
  if (!configuredKey || !providedKey) return false;
  const a = Buffer.from(configuredKey, 'utf8');
  const b = Buffer.from(providedKey.trim(), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
