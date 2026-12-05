import { NextRequest, NextResponse } from 'next/server';
import {
  getApplicantProfileById,
  listApplicantProfiles,
  upsertApplicantProfile,
} from '@/lib/server/repositories';
import {
  buildApplicantProfile,
  getMissingProfileQuestions,
  type CreateOrUpdateProfileInput,
} from '@/lib/server/profile-builder';
import { isValidDataOrigin } from '@/lib/server/isolation';
import type { ProfileCreationMethod } from '@/lib/types';

const VALID_CREATION_METHODS: readonly ProfileCreationMethod[] = [
  'cv_upload',
  'guided_questions',
  'cv_plus_questions',
];

export async function GET(req: NextRequest) {
  try {
    const profileId = req.nextUrl.searchParams.get('profileId');
    if (profileId) {
      const profile = getApplicantProfileById(profileId);
      if (!profile) {
        return NextResponse.json({ error: 'Profile not found.' }, { status: 404 });
      }
      return NextResponse.json({
        profile,
        missing_questions: getMissingProfileQuestions(profile),
      });
    }

    const originParam = req.nextUrl.searchParams.get('origin');
    const origin = originParam && isValidDataOrigin(originParam) ? originParam : 'live_user';
    const profiles = listApplicantProfiles(origin);

    return NextResponse.json({
      origin,
      count: profiles.length,
      profiles,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load profiles.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<CreateOrUpdateProfileInput>;
    const creationMethod = body.creation_method ?? 'guided_questions';
    if (!VALID_CREATION_METHODS.includes(creationMethod)) {
      return NextResponse.json({ error: 'Invalid creation_method.' }, { status: 400 });
    }

    const origin = body.data_origin && isValidDataOrigin(body.data_origin)
      ? body.data_origin
      : 'live_user';

    if (origin === 'synthetic_demo') {
      return NextResponse.json(
        { error: 'Synthetic demo profiles can only be imported via dataset import.' },
        { status: 400 }
      );
    }

    const profile = buildApplicantProfile({
      ...body,
      data_origin: origin,
      creation_method: creationMethod,
    });

    const outcome = upsertApplicantProfile(profile);
    const saved = getApplicantProfileById(profile.profile_id) ?? profile;

    return NextResponse.json(
      {
        status: outcome,
        profile: saved,
        missing_questions: getMissingProfileQuestions(saved),
      },
      { status: outcome === 'inserted' ? 201 : 200 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save profile.' },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<CreateOrUpdateProfileInput> & {
      profile_id?: string;
    };
    if (!body.profile_id || typeof body.profile_id !== 'string') {
      return NextResponse.json({ error: 'profile_id is required.' }, { status: 400 });
    }

    const existing = getApplicantProfileById(body.profile_id);
    if (!existing) {
      return NextResponse.json({ error: 'Profile not found.' }, { status: 404 });
    }
    if (existing.data_origin === 'synthetic_demo') {
      return NextResponse.json(
        { error: 'Synthetic demo profiles are immutable staging records.' },
        { status: 403 }
      );
    }

    const merged = buildApplicantProfile({
      ...existing,
      ...body,
      profile_id: existing.profile_id,
      data_origin: existing.data_origin,
      creation_method: body.creation_method ?? existing.creation_method ?? 'cv_plus_questions',
      education: body.education ? { ...existing.education, ...body.education } : existing.education,
      availability: body.availability
        ? { ...existing.availability, ...body.availability }
        : existing.availability,
      confirmed_by_applicant:
        body.confirmed_by_applicant !== undefined
          ? body.confirmed_by_applicant
          : existing.confirmed_by_applicant,
    });

    upsertApplicantProfile(merged);
    const saved = getApplicantProfileById(merged.profile_id) ?? merged;

    return NextResponse.json({
      status: 'updated',
      profile: saved,
      missing_questions: getMissingProfileQuestions(saved),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update profile.' },
      { status: 400 }
    );
  }
}
