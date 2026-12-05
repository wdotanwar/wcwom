import { GoogleGenAI, Type } from '@google/genai';
import type { ApplicantProfile, Vacancy } from '@/lib/types';

export interface ExtractedCVPayload {
  education: {
    qualification: string | null;
    country: string | null;
  };
  work_history: Array<{
    role: string;
    relevant_years: number;
    country: string;
  }>;
  volunteering_experience: Array<{
    role: string;
    years: number | null;
    country: string | null;
    skills: string[];
  }>;
  skills: string[];
  transferable_skills: string[];
  english_for_work: string | null;
  area: string | null;
  postcode_district: string | null;
  extracted_fields: string[];
}

export interface ExtractedVacancyPayload {
  title: string;
  employer: string | null;
  sector: string | null;
  area: string | null;
  postcode_district: string | null;
  contract_type: string | null;
  working_days: string[] | null;
  shift_start: string | null;
  shift_end: string | null;
  weekly_hours: number | null;
  full_time_reference_hours: number | null;
  advertised_hourly_pay_gbp: number | null;
  advertised_annual_pay_gbp: number | null;
  annual_pay_basis: string | null;
  pay_is_fixed: boolean | null;
  minimum_relevant_years: number | null;
  essential_skills: string[];
  desirable_skills: string[];
  essential_qualification: string | null;
  english_requirement: string | null;
  source_notes: string[];
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isNonEmptyString(val: unknown): val is string {
  return typeof val === 'string' && val.trim().length > 0;
}

function isNullableNumber(val: unknown): val is number | null {
  return val === null || (typeof val === 'number' && Number.isFinite(val));
}

export function validateExtractedCVPayload(raw: unknown): ExtractedCVPayload {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid CV extraction payload.');
  }
  const obj = raw as Record<string, unknown>;
  const eduRaw = (obj.education && typeof obj.education === 'object' ? obj.education : {}) as Record<
    string,
    unknown
  >;

  const workHistory = Array.isArray(obj.work_history)
    ? obj.work_history
        .filter((w) => w && typeof w === 'object')
        .map((w) => {
          const item = w as Record<string, unknown>;
          return {
            role: isNonEmptyString(item.role) ? item.role.trim() : '',
            relevant_years:
              typeof item.relevant_years === 'number' && Number.isFinite(item.relevant_years)
                ? Math.max(0, item.relevant_years)
                : 0,
            country: isNonEmptyString(item.country) ? item.country.trim() : '',
          };
        })
        .filter((w) => w.role.length > 0)
    : [];

  const volunteering = Array.isArray(obj.volunteering_experience)
    ? obj.volunteering_experience
        .filter((v) => v && typeof v === 'object')
        .map((v) => {
          const item = v as Record<string, unknown>;
          return {
            role: isNonEmptyString(item.role) ? item.role.trim() : '',
            years:
              typeof item.years === 'number' && Number.isFinite(item.years)
                ? Math.max(0, item.years)
                : null,
            country: isNonEmptyString(item.country) ? item.country.trim() : null,
            skills: Array.isArray(item.skills)
              ? item.skills.filter(isNonEmptyString).map((s) => s.trim())
              : [],
          };
        })
        .filter((v) => v.role.length > 0)
    : [];

  const skills = Array.isArray(obj.skills)
    ? obj.skills.filter(isNonEmptyString).map((s) => s.trim())
    : [];
  const transferableSkills = Array.isArray(obj.transferable_skills)
    ? obj.transferable_skills.filter(isNonEmptyString).map((s) => s.trim())
    : [];

  const qualification = isNonEmptyString(eduRaw.qualification) ? eduRaw.qualification.trim() : null;
  const qualCountry = isNonEmptyString(eduRaw.country) ? eduRaw.country.trim() : null;
  const english = isNonEmptyString(obj.english_for_work) ? obj.english_for_work.trim() : null;
  const area = isNonEmptyString(obj.area) ? obj.area.trim() : null;
  const postcodeDistrict = isNonEmptyString(obj.postcode_district)
    ? obj.postcode_district.trim().toUpperCase()
    : null;

  const extractedFields: string[] = [];
  if (qualification) extractedFields.push('education');
  if (workHistory.length > 0) extractedFields.push('work_history');
  if (volunteering.length > 0) extractedFields.push('volunteering_experience');
  if (skills.length > 0) extractedFields.push('skills');
  if (transferableSkills.length > 0) extractedFields.push('transferable_skills');
  if (english) extractedFields.push('english_for_work');
  if (area || postcodeDistrict) extractedFields.push('area_and_postcode');

  return {
    education: {
      qualification,
      country: qualCountry,
    },
    work_history: workHistory,
    volunteering_experience: volunteering,
    skills,
    transferable_skills: transferableSkills,
    english_for_work: english,
    area,
    postcode_district: postcodeDistrict,
    extracted_fields: extractedFields,
  };
}

export function validateExtractedVacancyPayload(raw: unknown): ExtractedVacancyPayload {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid vacancy extraction payload.');
  }
  const obj = raw as Record<string, unknown>;
  if (!isNonEmptyString(obj.title)) {
    throw new Error('Extracted vacancy must include a role title.');
  }

  return {
    title: obj.title.trim(),
    employer: isNonEmptyString(obj.employer) ? obj.employer.trim() : null,
    sector: isNonEmptyString(obj.sector) ? obj.sector.trim() : null,
    area: isNonEmptyString(obj.area) ? obj.area.trim() : null,
    postcode_district: isNonEmptyString(obj.postcode_district)
      ? obj.postcode_district.trim().toUpperCase()
      : null,
    contract_type: isNonEmptyString(obj.contract_type) ? obj.contract_type.trim() : null,
    working_days: Array.isArray(obj.working_days)
      ? obj.working_days.filter(isNonEmptyString).map((d) => d.trim())
      : null,
    shift_start: isNonEmptyString(obj.shift_start) ? obj.shift_start.trim() : null,
    shift_end: isNonEmptyString(obj.shift_end) ? obj.shift_end.trim() : null,
    weekly_hours: isNullableNumber(obj.weekly_hours) ? obj.weekly_hours : null,
    full_time_reference_hours: isNullableNumber(obj.full_time_reference_hours)
      ? obj.full_time_reference_hours
      : null,
    advertised_hourly_pay_gbp: isNullableNumber(obj.advertised_hourly_pay_gbp)
      ? obj.advertised_hourly_pay_gbp
      : null,
    advertised_annual_pay_gbp: isNullableNumber(obj.advertised_annual_pay_gbp)
      ? obj.advertised_annual_pay_gbp
      : null,
    annual_pay_basis: isNonEmptyString(obj.annual_pay_basis) ? obj.annual_pay_basis.trim() : null,
    pay_is_fixed: typeof obj.pay_is_fixed === 'boolean' ? obj.pay_is_fixed : null,
    minimum_relevant_years: isNullableNumber(obj.minimum_relevant_years)
      ? obj.minimum_relevant_years
      : null,
    essential_skills: Array.isArray(obj.essential_skills)
      ? obj.essential_skills.filter(isNonEmptyString).map((s) => s.trim())
      : [],
    desirable_skills: Array.isArray(obj.desirable_skills)
      ? obj.desirable_skills.filter(isNonEmptyString).map((s) => s.trim())
      : [],
    essential_qualification: isNonEmptyString(obj.essential_qualification)
      ? obj.essential_qualification.trim()
      : null,
    english_requirement: isNonEmptyString(obj.english_requirement)
      ? obj.english_requirement.trim()
      : null,
    source_notes: Array.isArray(obj.source_notes)
      ? obj.source_notes.filter(isNonEmptyString).map((n) => n.trim())
      : [],
  };
}

/**
 * Extracts structured profile capabilities from CV text via server-side Gemini API.
 * Never computes suitability scores, never infers capabilities from names/ethnicity,
 * and leaves missing fields strictly null.
 */
export async function extractProfileFromCVText(cvText: string): Promise<ExtractedCVPayload> {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Extract structured work capability fields from this CV text. Do NOT invent missing details—return null or empty arrays when not explicitly stated. Do NOT include name, ethnicity, age, or marital status.\n\nCV TEXT:\n${cvText}`,
    config: {
      systemInstruction:
        'You extract factual structured fields from CVs. Never guess or fabricate missing facts. Preserve overseas qualifications and overseas work experience accurately.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          education: {
            type: Type.OBJECT,
            properties: {
              qualification: { type: Type.STRING, nullable: true },
              country: { type: Type.STRING, nullable: true },
            },
          },
          work_history: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                role: { type: Type.STRING },
                relevant_years: { type: Type.NUMBER },
                country: { type: Type.STRING },
              },
            },
          },
          volunteering_experience: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                role: { type: Type.STRING },
                years: { type: Type.NUMBER, nullable: true },
                country: { type: Type.STRING, nullable: true },
                skills: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
            },
          },
          skills: { type: Type.ARRAY, items: { type: Type.STRING } },
          transferable_skills: { type: Type.ARRAY, items: { type: Type.STRING } },
          english_for_work: { type: Type.STRING, nullable: true },
          area: { type: Type.STRING, nullable: true },
          postcode_district: { type: Type.STRING, nullable: true },
        },
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim());
  return validateExtractedCVPayload(parsed);
}

/**
 * Extracts structured vacancy fields from raw job advert text via server-side Gemini API.
 * Preserves unknown/missing details as null and captures ambiguities/conflicts in source_notes.
 */
export async function extractVacancyFromText(advertText: string): Promise<ExtractedVacancyPayload> {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Extract structured vacancy fields from this job advert text. Never invent missing shift hours, pay rates, or full-time reference hours—keep unknown values null and record ambiguities or fee requests in source_notes.\n\nVACANCY TEXT:\n${advertText}`,
    config: {
      systemInstruction:
        'You extract factual job vacancy terms. Never fabricate hours, pay, or requirements. Note any conflicting shift claims, pro-rata ambiguity, or upfront fee requests in source_notes.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          employer: { type: Type.STRING, nullable: true },
          sector: { type: Type.STRING, nullable: true },
          area: { type: Type.STRING, nullable: true },
          postcode_district: { type: Type.STRING, nullable: true },
          contract_type: { type: Type.STRING, nullable: true },
          working_days: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            nullable: true,
          },
          shift_start: { type: Type.STRING, nullable: true },
          shift_end: { type: Type.STRING, nullable: true },
          weekly_hours: { type: Type.NUMBER, nullable: true },
          full_time_reference_hours: { type: Type.NUMBER, nullable: true },
          advertised_hourly_pay_gbp: { type: Type.NUMBER, nullable: true },
          advertised_annual_pay_gbp: { type: Type.NUMBER, nullable: true },
          annual_pay_basis: { type: Type.STRING, nullable: true },
          pay_is_fixed: { type: Type.BOOLEAN, nullable: true },
          minimum_relevant_years: { type: Type.NUMBER, nullable: true },
          essential_skills: { type: Type.ARRAY, items: { type: Type.STRING } },
          desirable_skills: { type: Type.ARRAY, items: { type: Type.STRING } },
          essential_qualification: { type: Type.STRING, nullable: true },
          english_requirement: { type: Type.STRING, nullable: true },
          source_notes: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim());
  return validateExtractedVacancyPayload(parsed);
}

export function mapExtractedVacancyToVacancy(
  extracted: ExtractedVacancyPayload,
  vacancyId: string
): Vacancy {
  const missing: string[] = [];
  if (!extracted.working_days || !extracted.shift_start || !extracted.shift_end) {
    missing.push('working_days_or_shift_window_unspecified');
  }
  if (
    extracted.advertised_hourly_pay_gbp === null &&
    extracted.advertised_annual_pay_gbp !== null &&
    extracted.full_time_reference_hours === null
  ) {
    missing.push('hourly_pay_uncalculated_missing_full_time_reference_hours');
  }

  return {
    vacancy_id: vacancyId,
    data_origin: 'live_user',
    source_provider: 'user_manual_entry',
    external_id: null,
    status: 'user_supplied',
    publication_status: 'draft',
    employer: extracted.employer,
    title: extracted.title,
    sector: extracted.sector,
    area: extracted.area,
    location: extracted.area,
    postcode_district: extracted.postcode_district,
    contract_type: extracted.contract_type,
    working_days: extracted.working_days,
    shift_start: extracted.shift_start,
    shift_end: extracted.shift_end,
    weekly_hours: extracted.weekly_hours,
    full_time_reference_hours: extracted.full_time_reference_hours,
    advertised_hourly_pay_gbp: extracted.advertised_hourly_pay_gbp,
    advertised_annual_pay_gbp: extracted.advertised_annual_pay_gbp,
    annual_pay_basis: extracted.annual_pay_basis,
    pay_is_fixed: extracted.pay_is_fixed,
    minimum_relevant_years: extracted.minimum_relevant_years,
    essential_skills: extracted.essential_skills,
    desirable_skills: extracted.desirable_skills,
    essential_qualification: extracted.essential_qualification,
    english_requirement: extracted.english_requirement,
    source_label: 'User-entered vacancy',
    source_notes: extracted.source_notes,
    source_url: null,
    application_url: null,
    posting_date: null,
    expiry_date: null,
    last_checked_date: new Date().toISOString().slice(0, 10),
    missing_or_conflicting_info: missing,
  };
}

export function mergeExtractedCVIntoProfilePatch(
  extracted: ExtractedCVPayload
): Partial<ApplicantProfile> {
  return {
    creation_method: 'cv_plus_questions',
    cv_extracted_fields: extracted.extracted_fields,
    confirmed_by_applicant: false,
    education: {
      qualification: extracted.education.qualification,
      country: extracted.education.country,
    },
    work_history: extracted.work_history,
    volunteering_experience: extracted.volunteering_experience,
    skills: extracted.skills,
    transferable_skills: extracted.transferable_skills,
    english_for_work: extracted.english_for_work,
    area: extracted.area,
    postcode_district: extracted.postcode_district,
  };
}
