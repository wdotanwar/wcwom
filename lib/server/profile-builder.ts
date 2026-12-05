import crypto from 'node:crypto';
import type {
  ApplicantProfile,
  DataOrigin,
  EducationRecord,
  ProfileCreationMethod,
  VolunteeringItem,
  WorkHistoryItem,
} from '@/lib/types';

export type MissingProfileQuestionKey =
  | 'education'
  | 'work_history'
  | 'skills'
  | 'english_for_work'
  | 'area_and_postcode'
  | 'availability'
  | 'commute_and_travel_limits'
  | 'minimum_hourly_pay';

export interface MissingQuestionPrompt {
  key: MissingProfileQuestionKey;
  question: string;
  reason: string;
}

export interface CreateOrUpdateProfileInput {
  profile_id?: string;
  data_origin?: DataOrigin;
  display_name?: string | null;
  demo_ethnic_background?: string | null;
  creation_method: ProfileCreationMethod;
  cv_extracted_fields?: string[];
  confirmed_by_applicant?: boolean;

  area?: string | null;
  postcode_district?: string | null;
  availability?: {
    days?: string[];
    start?: string | null;
    end?: string | null;
  };
  availability_is_fixed?: boolean | null;
  availability_note?: string | null;
  maximum_commute_minutes?: number | null;
  commute_limit_is_fixed?: boolean | null;
  maximum_return_travel_cost_gbp?: number | null;
  travel_cost_limit_is_fixed?: boolean | null;
  minimum_hourly_pay_gbp?: number | null;
  minimum_pay_is_fixed?: boolean | null;

  education?: Partial<EducationRecord>;
  work_history?: WorkHistoryItem[];
  skills?: string[];
  transferable_skills?: string[];
  volunteering_experience?: VolunteeringItem[];
  english_for_work?: string | null;
}

/**
 * Inspects an ApplicantProfile (typically after CV extraction) and returns ONLY the fields
 * that remain missing or unconfirmed, so applicants are never asked to re-enter data
 * already extracted from their CV.
 */
export function getMissingProfileQuestions(
  profile: Partial<ApplicantProfile>
): MissingQuestionPrompt[] {
  const missing: MissingQuestionPrompt[] = [];

  if (!profile.education?.qualification) {
    missing.push({
      key: 'education',
      question: 'What is your highest qualification and which country was it awarded in?',
      reason: 'Not detected in CV.',
    });
  }

  if (
    (!profile.work_history || profile.work_history.length === 0) &&
    (!profile.volunteering_experience || profile.volunteering_experience.length === 0)
  ) {
    missing.push({
      key: 'work_history',
      question: 'What relevant paid work or volunteering experience do you have (role, years, country)?',
      reason: 'No work or volunteering history extracted.',
    });
  }

  if (
    (!profile.skills || profile.skills.length === 0) &&
    (!profile.transferable_skills || profile.transferable_skills.length === 0)
  ) {
    missing.push({
      key: 'skills',
      question: 'Which practical or transferable skills do you feel confident using at work?',
      reason: 'Skills list is empty.',
    });
  }

  if (!profile.english_for_work) {
    missing.push({
      key: 'english_for_work',
      question: 'How would you describe your spoken and written English for workplace tasks?',
      reason: 'Not stated on CV.',
    });
  }

  if (!profile.area && !profile.postcode_district) {
    missing.push({
      key: 'area_and_postcode',
      question: 'Which local area and postcode district do you live in (e.g. Thornton Heath, CR7)?',
      reason: 'Broad residential location is needed for local commute suitability.',
    });
  }

  if (!profile.availability?.days?.length || !profile.availability?.start || !profile.availability?.end) {
    missing.push({
      key: 'availability',
      question:
        'Which days and times can you work, and is that availability fixed (for example around caring or school hours) or flexible?',
      reason: 'Working hours availability is rarely included on a CV.',
    });
  }

  if (profile.maximum_commute_minutes == null || profile.maximum_return_travel_cost_gbp == null) {
    missing.push({
      key: 'commute_and_travel_limits',
      question:
        'What is your maximum commute time (in minutes) and maximum return travel budget (£), and are those limits fixed?',
      reason: 'Practical travel limits are not included on a CV.',
    });
  }

  if (profile.minimum_hourly_pay_gbp == null) {
    missing.push({
      key: 'minimum_hourly_pay',
      question: 'What is your minimum acceptable hourly pay (£/hr), and is that fixed or flexible?',
      reason: 'Pay expectations are not included on a CV.',
    });
  }

  return missing;
}

export function buildApplicantProfile(input: CreateOrUpdateProfileInput): ApplicantProfile {
  const id =
    input.profile_id?.trim() ||
    `WC-LIVE-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

  return {
    profile_id: id,
    data_origin: input.data_origin ?? 'live_user',
    display_name: input.display_name ?? null,
    demo_ethnic_background: input.demo_ethnic_background ?? null,
    creation_method: input.creation_method,
    cv_extracted_fields: input.cv_extracted_fields ?? [],
    confirmed_by_applicant: input.confirmed_by_applicant ?? false,
    area: input.area ?? null,
    postcode_district: input.postcode_district ?? null,
    availability: {
      days: input.availability?.days ?? [],
      start: input.availability?.start ?? null,
      end: input.availability?.end ?? null,
    },
    availability_is_fixed: input.availability_is_fixed ?? null,
    availability_note: input.availability_note ?? null,
    maximum_commute_minutes: input.maximum_commute_minutes ?? null,
    commute_limit_is_fixed: input.commute_limit_is_fixed ?? null,
    maximum_return_travel_cost_gbp: input.maximum_return_travel_cost_gbp ?? null,
    travel_cost_limit_is_fixed: input.travel_cost_limit_is_fixed ?? null,
    minimum_hourly_pay_gbp: input.minimum_hourly_pay_gbp ?? null,
    minimum_pay_is_fixed: input.minimum_pay_is_fixed ?? null,
    education: {
      qualification: input.education?.qualification ?? null,
      country: input.education?.country ?? null,
      acceptance_for_this_role: input.education?.acceptance_for_this_role,
      qualification_acceptance_status: input.education?.qualification_acceptance_status ?? null,
    },
    work_history: input.work_history ?? [],
    skills: input.skills ?? [],
    transferable_skills: input.transferable_skills ?? [],
    volunteering_experience: input.volunteering_experience ?? [],
    english_for_work: input.english_for_work ?? null,
  };
}
