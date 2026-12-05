import { NextRequest, NextResponse } from 'next/server';
import { assessApplicantAgainstVacancy } from '@/lib/cjse/engine';
import {
  getApplicantProfileById,
  getAssessmentCaseById,
  getVacancyById,
  listAssessmentHistory,
  saveAssessmentRun,
} from '@/lib/server/repositories';

export async function GET(req: NextRequest) {
  try {
    const profileId = req.nextUrl.searchParams.get('profileId') ?? undefined;
    const vacancyId = req.nextUrl.searchParams.get('vacancyId') ?? undefined;
    const caseId = req.nextUrl.searchParams.get('caseId') ?? undefined;

    const history = listAssessmentHistory({ profileId, vacancyId, caseId });
    return NextResponse.json({
      count: history.length,
      assessments: history,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to read assessment history.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      case_id?: string;
      profile_id?: string;
      vacancy_id?: string;
      live_travel_context?: {
        journey_minutes: number | null;
        return_travel_cost_gbp: number | null;
      };
    };

    if (body.case_id) {
      const testCase = getAssessmentCaseById(body.case_id);
      if (!testCase) {
        return NextResponse.json({ error: 'Assessment case not found.' }, { status: 404 });
      }
      const profile = getApplicantProfileById(testCase.profile_id);
      const vacancy = getVacancyById(testCase.vacancy_id);
      if (!profile || !vacancy) {
        return NextResponse.json(
          { error: 'Referenced profile or vacancy missing.' },
          { status: 404 }
        );
      }

      const output = assessApplicantAgainstVacancy({
        profile,
        vacancy,
        simulatedTravelContext:
          testCase.data_origin === 'synthetic_demo'
            ? {
                simulated_journey_minutes: testCase.simulated_journey_minutes,
                simulated_return_travel_cost_gbp: testCase.simulated_return_travel_cost_gbp,
              }
            : null,
      });

      saveAssessmentRun(output, testCase.case_id);
      return NextResponse.json({ assessment: output }, { status: 201 });
    }

    if (!body.profile_id || !body.vacancy_id) {
      return NextResponse.json(
        { error: 'Provide either case_id or both profile_id and vacancy_id.' },
        { status: 400 }
      );
    }

    const profile = getApplicantProfileById(body.profile_id);
    const vacancy = getVacancyById(body.vacancy_id);
    if (!profile || !vacancy) {
      return NextResponse.json(
        { error: 'Profile or vacancy not found.' },
        { status: 404 }
      );
    }

    const output = assessApplicantAgainstVacancy({
      profile,
      vacancy,
      liveTravelContext: body.live_travel_context ?? null,
    });

    saveAssessmentRun(output);
    return NextResponse.json({ assessment: output }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to execute suitability assessment.' },
      { status: 400 }
    );
  }
}
