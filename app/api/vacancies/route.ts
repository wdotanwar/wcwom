import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { listVacancies, upsertVacancy } from '@/lib/server/repositories';
import {
  isValidDataOrigin,
  sanitizeExternalUrl,
  sanitizeVacancyForDisplay,
} from '@/lib/server/isolation';
import type { Vacancy } from '@/lib/types';

export async function GET(req: NextRequest) {
  try {
    const includeDemo = req.nextUrl.searchParams.get('includeDemo') === 'true';
    const sector = req.nextUrl.searchParams.get('sector')?.trim().toLowerCase();
    const area = req.nextUrl.searchParams.get('area')?.trim().toLowerCase();

    let vacancies = listVacancies({ excludeDemo: !includeDemo });
    if (sector) {
      vacancies = vacancies.filter((v) => (v.sector ?? '').toLowerCase().includes(sector));
    }
    if (area) {
      vacancies = vacancies.filter(
        (v) =>
          (v.area ?? '').toLowerCase().includes(area) ||
          (v.postcode_district ?? '').toLowerCase().includes(area)
      );
    }

    return NextResponse.json({
      count: vacancies.length,
      vacancies: vacancies.map(sanitizeVacancyForDisplay),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load vacancies.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<Vacancy>;
    if (!body.title || typeof body.title !== 'string' || !body.title.trim()) {
      return NextResponse.json({ error: 'Vacancy title is required.' }, { status: 400 });
    }

    const origin =
      body.data_origin && isValidDataOrigin(body.data_origin) ? body.data_origin : 'live_user';
    if (origin === 'synthetic_demo') {
      return NextResponse.json(
        { error: 'Synthetic demo vacancies must come from the dataset importer.' },
        { status: 400 }
      );
    }

    const vacancyId =
      body.vacancy_id?.trim() ||
      `WC-USR-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    const missingOrConflicting: string[] = Array.isArray(body.missing_or_conflicting_info)
      ? body.missing_or_conflicting_info.map(String)
      : [];
    if (!body.working_days || !body.shift_start || !body.shift_end) {
      missingOrConflicting.push('working_days_or_shift_window_unspecified');
    }
    if (
      body.advertised_hourly_pay_gbp == null &&
      body.advertised_annual_pay_gbp != null &&
      !body.full_time_reference_hours
    ) {
      missingOrConflicting.push('hourly_pay_uncalculated_missing_full_time_reference_hours');
    }

    const vacancy: Vacancy = {
      vacancy_id: vacancyId,
      data_origin: origin,
      source_provider: body.source_provider ?? 'manual_user_entry',
      external_id: body.external_id ?? null,
      status: body.status ?? 'user_supplied',
      publication_status: body.publication_status ?? 'draft',
      employer: body.employer ?? null,
      title: body.title.trim(),
      sector: body.sector ?? null,
      area: body.area ?? null,
      location: body.location ?? body.area ?? null,
      postcode_district: body.postcode_district ?? null,
      contract_type: body.contract_type ?? null,
      working_days: Array.isArray(body.working_days) ? body.working_days.map(String) : null,
      shift_start: body.shift_start ?? null,
      shift_end: body.shift_end ?? null,
      weekly_hours: typeof body.weekly_hours === 'number' ? body.weekly_hours : null,
      full_time_reference_hours:
        typeof body.full_time_reference_hours === 'number' ? body.full_time_reference_hours : null,
      advertised_hourly_pay_gbp:
        typeof body.advertised_hourly_pay_gbp === 'number' ? body.advertised_hourly_pay_gbp : null,
      advertised_annual_pay_gbp:
        typeof body.advertised_annual_pay_gbp === 'number' ? body.advertised_annual_pay_gbp : null,
      annual_pay_basis: body.annual_pay_basis ?? null,
      pay_is_fixed: typeof body.pay_is_fixed === 'boolean' ? body.pay_is_fixed : null,
      minimum_relevant_years:
        typeof body.minimum_relevant_years === 'number' ? body.minimum_relevant_years : null,
      essential_skills: Array.isArray(body.essential_skills)
        ? body.essential_skills.map(String)
        : [],
      desirable_skills: Array.isArray(body.desirable_skills)
        ? body.desirable_skills.map(String)
        : [],
      essential_qualification: body.essential_qualification ?? null,
      english_requirement: body.english_requirement ?? null,
      source_label: body.source_label ?? 'User-entered vacancy',
      source_notes: Array.isArray(body.source_notes) ? body.source_notes.map(String) : [],
      source_url: sanitizeExternalUrl(body.source_url),
      application_url: sanitizeExternalUrl(body.application_url),
      posting_date: body.posting_date ?? null,
      expiry_date: body.expiry_date ?? null,
      last_checked_date: body.last_checked_date ?? new Date().toISOString().slice(0, 10),
      missing_or_conflicting_info: [...new Set(missingOrConflicting)],
    };

    const status = upsertVacancy(vacancy);
    return NextResponse.json(
      { status, vacancy: sanitizeVacancyForDisplay(vacancy) },
      { status: status === 'inserted' ? 201 : 200 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save vacancy.' },
      { status: 400 }
    );
  }
}
