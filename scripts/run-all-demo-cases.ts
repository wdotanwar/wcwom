import {
  getApplicantProfileById,
  getVacancyById,
  listAssessmentCases,
  saveAssessmentRun,
} from '@/lib/server/repositories';
import { assessApplicantAgainstVacancy } from '@/lib/cjse/engine';

function main(): void {
  const cases = listAssessmentCases('synthetic_demo');
  const pathwayCounts: Record<string, number> = {};
  let matches = 0;
  let mismatches = 0;

  for (const item of cases) {
    const profile = getApplicantProfileById(item.profile_id);
    const vacancy = getVacancyById(item.vacancy_id);
    if (!profile || !vacancy) {
      throw new Error(`Missing reference for case ${item.case_id}`);
    }

    const output = assessApplicantAgainstVacancy({
      profile,
      vacancy,
      simulatedTravelContext: {
        simulated_journey_minutes: item.simulated_journey_minutes,
        simulated_return_travel_cost_gbp: item.simulated_return_travel_cost_gbp,
      },
    });

    saveAssessmentRun(output, item.case_id);
    pathwayCounts[output.primary_readiness_pathway] =
      (pathwayCounts[output.primary_readiness_pathway] || 0) + 1;

    if (output.primary_readiness_pathway === item.expected_primary_pathway) {
      matches++;
    } else {
      mismatches++;
    }
  }

  console.log(
    JSON.stringify(
      {
        total_cases_executed: cases.length,
        pathway_matches: matches,
        pathway_mismatches: mismatches,
        pathway_counts: pathwayCounts,
      },
      null,
      2
    )
  );
}

main();
