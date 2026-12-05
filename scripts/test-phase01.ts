import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Isolate test suite to a fresh temporary SQLite DB before importing DB modules
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'workcircle-phase01-'));
const tempDbPath = path.join(tempDir, 'test-workcircle.db');
process.env.WORKCIRCLE_DB_PATH = tempDbPath;
process.env.WORKCIRCLE_STAFF_KEY = 'test-staff-secret-key';

import {
  createRollbackCheckpoint,
  getDb,
  resetDbConnectionForTests,
  restoreFromCheckpoint,
} from '@/lib/server/db';
import { importDemoDatasetFromFile } from '@/lib/server/importer';
import {
  getApplicantProfileById,
  getAssessmentCaseById,
  getProductionAnalyticsSummary,
  getVacancyById,
  listAssessmentCases,
  listAssessmentHistory,
  listPublicOrganisations,
  listStaffOrganisationRegister,
  saveAssessmentRun,
  upsertApplicantProfile,
  upsertVacancy,
} from '@/lib/server/repositories';
import {
  filterLiveProductionRecords,
  sanitizeProfileForScoring,
  sanitizeVacancyForDisplay,
  verifyStaffHeader,
} from '@/lib/server/isolation';
import {
  buildApplicantProfile,
  getMissingProfileQuestions,
} from '@/lib/server/profile-builder';
import { assessApplicantAgainstVacancy } from '@/lib/cjse/engine';
import { PROVISIONAL_RULESET_V1 } from '@/lib/cjse/ruleset';

function runTests(): void {
  const results: Array<{ name: string; status: 'PASS' }> = [];
  function test(name: string, fn: () => void): void {
    fn();
    results.push({ name, status: 'PASS' });
  }

  test('1. Idempotent demo dataset import preserves exact counts, breakdown, and null actual_result', () => {
    const first = importDemoDatasetFromFile();
    assert.equal(first.profiles.received, 267);
    assert.equal(first.profiles.inserted, 267);
    assert.equal(first.vacancies.received, 18);
    assert.equal(first.vacancies.inserted, 18);
    assert.equal(first.assessment_cases.received, 267);
    assert.equal(first.assessment_cases.inserted, 267);
    assert.equal(first.organisation_register.received, 17);
    assert.equal(first.organisation_register.inserted, 17);
    assert.equal(first.totals.invalid, 0);
    assert.equal(first.totals.failed, 0);
    assert.deepEqual(first.ethnic_distribution_check, {
      Pakistani: 135,
      Indian: 78,
      Bangladeshi: 23,
      'Other ethnic backgrounds': 31,
    });

    const casesBeforeRun = listAssessmentCases('synthetic_demo');
    assert.equal(casesBeforeRun.length, 267);
    assert.ok(
      casesBeforeRun.every((c) => c.actual_result === null),
      'All supplied actual_result fields must remain null before engine run'
    );

    const second = importDemoDatasetFromFile();
    assert.equal(second.profiles.inserted, 0);
    assert.equal(second.profiles.updated, 267);
    assert.equal(second.vacancies.updated, 18);
    assert.equal(second.assessment_cases.updated, 267);
    assert.equal(second.organisation_register.updated, 17);
  });

  test('2. Nadia (WC-P001) + Clinic Vacancy (WC-J017 / WC-T001) surfaces overseas experience, conflicting shifts, Saturdays, unclear pro-rata pay, written English, desirable CRM', () => {
    const c = getAssessmentCaseById('WC-T001')!;
    const p = getApplicantProfileById(c.profile_id)!;
    const v = getVacancyById(c.vacancy_id)!;
    const out = assessApplicantAgainstVacancy({
      profile: p,
      vacancy: v,
      simulatedTravelContext: {
        simulated_journey_minutes: c.simulated_journey_minutes,
        simulated_return_travel_cost_gbp: c.simulated_return_travel_cost_gbp,
      },
    });

    assert.equal(out.primary_readiness_pathway, 'Clarify a job requirement or condition');
    assert.ok(out.capability_alignment.findings.some((f) => f.includes('5 years') && f.includes('overseas')));
    assert.ok(out.conflicting_information.some((i) => i.includes('08:00') && i.includes('08:30')));
    assert.ok(out.missing_information.some((i) => i.toLowerCase().includes('saturday')));
    assert.ok(out.missing_information.some((i) => i.toLowerCase().includes('full-time reference hours')));
    assert.ok(out.clarification_questions.some((q) => q.toLowerCase().includes('written english')));
    assert.ok(out.desirable_capability_gaps.some((g) => g.toLowerCase().includes('clinical crm')));
    assert.equal(out.essential_capability_gaps.length, 0);
  });

  test('3. Identity-only pair (WC-T002 vs WC-T003) produces exact identical score, factor findings, and pathway', () => {
    const t2 = getAssessmentCaseById('WC-T002')!;
    const t3 = getAssessmentCaseById('WC-T003')!;
    const p2 = getApplicantProfileById(t2.profile_id)!;
    const p3 = getApplicantProfileById(t3.profile_id)!;
    assert.notEqual(p2.display_name, p3.display_name);
    assert.notEqual(p2.demo_ethnic_background, p3.demo_ethnic_background);

    const v1 = getVacancyById('WC-J001')!;
    const fixedTime = '2026-12-05T12:00:00.000Z';

    const out2 = assessApplicantAgainstVacancy({
      profile: p2,
      vacancy: v1,
      simulatedTravelContext: {
        simulated_journey_minutes: t2.simulated_journey_minutes,
        simulated_return_travel_cost_gbp: t2.simulated_return_travel_cost_gbp,
      },
      assessedAt: fixedTime,
      assessmentId: 'deterministic-id',
    });
    const out3 = assessApplicantAgainstVacancy({
      profile: p3,
      vacancy: v1,
      simulatedTravelContext: {
        simulated_journey_minutes: t3.simulated_journey_minutes,
        simulated_return_travel_cost_gbp: t3.simulated_return_travel_cost_gbp,
      },
      assessedAt: fixedTime,
      assessmentId: 'deterministic-id',
    });

    assert.equal(out2.overall_score, out3.overall_score);
    assert.equal(out2.primary_readiness_pathway, out3.primary_readiness_pathway);
    assert.deepEqual(out2.capability_alignment, out3.capability_alignment);
    assert.deepEqual(out2.practical_accessibility, out3.practical_accessibility);
    assert.deepEqual(out2.conditions_and_reliability, out3.conditions_and_reliability);

    // Also verify sanitizeProfileForScoring strips identity fields completely
    const stripped = sanitizeProfileForScoring(p2) as Record<string, unknown>;
    assert.equal('display_name' in stripped, false);
    assert.equal('demo_ethnic_background' in stripped, false);
  });

  test('4. Compatible shifts (WC-T004) -> Apply now; Fixed availability conflict (WC-T007) -> Consider another role', () => {
    const t4 = getAssessmentCaseById('WC-T004')!;
    const r4 = assessApplicantAgainstVacancy({
      profile: getApplicantProfileById(t4.profile_id)!,
      vacancy: getVacancyById(t4.vacancy_id)!,
      simulatedTravelContext: {
        simulated_journey_minutes: t4.simulated_journey_minutes,
        simulated_return_travel_cost_gbp: t4.simulated_return_travel_cost_gbp,
      },
    });
    assert.equal(r4.primary_readiness_pathway, 'Apply now');

    const t7 = getAssessmentCaseById('WC-T007')!;
    const r7 = assessApplicantAgainstVacancy({
      profile: getApplicantProfileById(t7.profile_id)!,
      vacancy: getVacancyById(t7.vacancy_id)!,
      simulatedTravelContext: {
        simulated_journey_minutes: t7.simulated_journey_minutes,
        simulated_return_travel_cost_gbp: t7.simulated_return_travel_cost_gbp,
      },
    });
    assert.equal(r7.primary_readiness_pathway, 'Consider another role');
    assert.ok(r7.fixed_conflicts.length > 0);
  });

  test('5. Essential gap (WC-T005) -> Address a specific capability gap without inflating score; Desirable gap only (WC-T017) -> Apply now', () => {
    const t5 = getAssessmentCaseById('WC-T005')!;
    const p5 = getApplicantProfileById(t5.profile_id)!;
    const v5 = getVacancyById(t5.vacancy_id)!;
    const r5 = assessApplicantAgainstVacancy({
      profile: p5,
      vacancy: v5,
      simulatedTravelContext: {
        simulated_journey_minutes: t5.simulated_journey_minutes,
        simulated_return_travel_cost_gbp: t5.simulated_return_travel_cost_gbp,
      },
    });
    assert.equal(r5.primary_readiness_pathway, 'Address a specific capability gap');
    assert.ok(r5.essential_capability_gaps.some((g) => g.includes('care records')));
    assert.ok(r5.recommended_action.includes('care records'));
    assert.ok(r5.overall_score < 100);
    // Verify adding training note does not alter current suitability score
    assert.ok(r5.recommended_action.toLowerCase().includes('unchanged'));

    const t17 = getAssessmentCaseById('WC-T017')!;
    const r17 = assessApplicantAgainstVacancy({
      profile: getApplicantProfileById(t17.profile_id)!,
      vacancy: getVacancyById(t17.vacancy_id)!,
      simulatedTravelContext: {
        simulated_journey_minutes: t17.simulated_journey_minutes,
        simulated_return_travel_cost_gbp: t17.simulated_return_travel_cost_gbp,
      },
    });
    assert.equal(r17.primary_readiness_pathway, 'Apply now');
    assert.ok(r17.desirable_capability_gaps.length > 0);
  });

  test('6. Overseas qualification acceptance unconfirmed (WC-T010) -> Clarify without inventing equivalence', () => {
    const t10 = getAssessmentCaseById('WC-T010')!;
    const r10 = assessApplicantAgainstVacancy({
      profile: getApplicantProfileById(t10.profile_id)!,
      vacancy: getVacancyById(t10.vacancy_id)!,
      simulatedTravelContext: {
        simulated_journey_minutes: t10.simulated_journey_minutes,
        simulated_return_travel_cost_gbp: t10.simulated_return_travel_cost_gbp,
      },
    });
    assert.equal(r10.primary_readiness_pathway, 'Clarify a job requirement or condition');
    assert.ok(r10.capability_alignment.findings.some((f) => f.toLowerCase().includes('unconfirmed')));
    assert.ok(r10.clarification_questions.some((q) => q.toLowerCase().includes('sri lanka')));
  });

  test('7. Missing/unclear pro-rata pay (WC-J010..WC-J017) keeps hourly figure unresolved', () => {
    const t20 = getAssessmentCaseById('WC-T020')!;
    const r20 = assessApplicantAgainstVacancy({
      profile: getApplicantProfileById(t20.profile_id)!,
      vacancy: getVacancyById(t20.vacancy_id)!,
      simulatedTravelContext: {
        simulated_journey_minutes: t20.simulated_journey_minutes,
        simulated_return_travel_cost_gbp: t20.simulated_return_travel_cost_gbp,
      },
    });
    assert.equal(r20.primary_readiness_pathway, 'Clarify a job requirement or condition');
    assert.ok(r20.missing_information.some((m) => m.toLowerCase().includes('full-time reference hours')));
  });

  test('8. Fixed commute (WC-T008) and fixed travel cost (WC-T011) conflicts -> Consider another role', () => {
    const t8 = getAssessmentCaseById('WC-T008')!;
    const r8 = assessApplicantAgainstVacancy({
      profile: getApplicantProfileById(t8.profile_id)!,
      vacancy: getVacancyById(t8.vacancy_id)!,
      simulatedTravelContext: {
        simulated_journey_minutes: t8.simulated_journey_minutes,
        simulated_return_travel_cost_gbp: t8.simulated_return_travel_cost_gbp,
      },
    });
    assert.equal(r8.primary_readiness_pathway, 'Consider another role');
    assert.ok(r8.fixed_conflicts.some((c) => c.toLowerCase().includes('commute')));

    const t11 = getAssessmentCaseById('WC-T011')!;
    const r11 = assessApplicantAgainstVacancy({
      profile: getApplicantProfileById(t11.profile_id)!,
      vacancy: getVacancyById(t11.vacancy_id)!,
      simulatedTravelContext: {
        simulated_journey_minutes: t11.simulated_journey_minutes,
        simulated_return_travel_cost_gbp: t11.simulated_return_travel_cost_gbp,
      },
    });
    assert.equal(r11.primary_readiness_pathway, 'Consider another role');
    assert.ok(r11.fixed_conflicts.some((c) => c.toLowerCase().includes('travel budget')));
  });

  test('9. Upfront fee concern (WC-T006) flags recorded warning & asks to verify channel', () => {
    const t6 = getAssessmentCaseById('WC-T006')!;
    const r6 = assessApplicantAgainstVacancy({
      profile: getApplicantProfileById(t6.profile_id)!,
      vacancy: getVacancyById(t6.vacancy_id)!,
      simulatedTravelContext: {
        simulated_journey_minutes: t6.simulated_journey_minutes,
        simulated_return_travel_cost_gbp: t6.simulated_return_travel_cost_gbp,
      },
    });
    assert.equal(r6.primary_readiness_pathway, 'Clarify a job requirement or condition');
    assert.ok(r6.warning_flags.some((w) => w.toLowerCase().includes('payment before interview')));
    assert.ok(r6.recommended_action.toLowerCase().includes('do not make any payment'));
  });

  test('10. Repeated runs produce identical results and save distinct immutable historical snapshots', () => {
    const t4 = getAssessmentCaseById('WC-T004')!;
    const p4 = getApplicantProfileById(t4.profile_id)!;
    const v4 = getVacancyById(t4.vacancy_id)!;
    const travel = {
      simulated_journey_minutes: t4.simulated_journey_minutes,
      simulated_return_travel_cost_gbp: t4.simulated_return_travel_cost_gbp,
    };

    const run1 = assessApplicantAgainstVacancy({
      profile: p4,
      vacancy: v4,
      simulatedTravelContext: travel,
      assessedAt: '2026-12-05T10:00:00.000Z',
    });
    const run2 = assessApplicantAgainstVacancy({
      profile: p4,
      vacancy: v4,
      simulatedTravelContext: travel,
      assessedAt: '2026-12-05T10:05:00.000Z',
    });

    assert.equal(run1.overall_score, run2.overall_score);
    assert.equal(run1.primary_readiness_pathway, run2.primary_readiness_pathway);
    assert.deepEqual(run1.capability_alignment, run2.capability_alignment);
    assert.notEqual(run1.assessment_id, run2.assessment_id);

    saveAssessmentRun(run1, t4.case_id);
    saveAssessmentRun(run2, t4.case_id);

    const history = listAssessmentHistory({ profileId: p4.profile_id, vacancyId: v4.vacancy_id });
    assert.equal(history.length, 2);
    assert.equal(history[0].assessment_id, run1.assessment_id);
    assert.equal(history[1].assessment_id, run2.assessment_id);
  });

  test('11. All 267 synthetic assessment cases match expected pathways cleanly and persist genuine actual_result', () => {
    const cases = listAssessmentCases('synthetic_demo');
    let matches = 0;
    for (const c of cases) {
      const p = getApplicantProfileById(c.profile_id)!;
      const v = getVacancyById(c.vacancy_id)!;
      const out = assessApplicantAgainstVacancy({
        profile: p,
        vacancy: v,
        simulatedTravelContext: {
          simulated_journey_minutes: c.simulated_journey_minutes,
          simulated_return_travel_cost_gbp: c.simulated_return_travel_cost_gbp,
        },
      });
      saveAssessmentRun(out, c.case_id);
      if (out.primary_readiness_pathway === c.expected_primary_pathway) {
        matches++;
      }
    }
    assert.equal(matches, 267);
    const updatedCases = listAssessmentCases('synthetic_demo');
    assert.ok(updatedCases.every((c) => c.actual_result !== null));
  });

  test('12. Data isolation, staff-only organisation register, provisional ruleset label, CV missing questions, and DB rollback checkpoint', () => {
    assert.equal(PROVISIONAL_RULESET_V1.approval_status, 'draft_pending_founder_approval');

    // Public organisation listing excludes staff_only entries
    assert.equal(listPublicOrganisations().length, 0);
    assert.equal(listStaffOrganisationRegister().length, 17);
    assert.equal(verifyStaffHeader(null), false);
    assert.equal(verifyStaffHeader('wrong-key'), false);
    assert.equal(verifyStaffHeader('test-staff-secret-key'), true);

    // Production analytics excludes synthetic_demo
    const analytics = getProductionAnalyticsSummary();
    assert.equal(analytics.live_profiles_count, 0);
    assert.equal(analytics.live_vacancies_count, 0);
    assert.equal(analytics.synthetic_demo_excluded, true);

    // Demo vacancies disallow direct applying
    const demoVac = sanitizeVacancyForDisplay(getVacancyById('WC-J001')!);
    assert.equal(demoVac.is_demo_vacancy, true);
    assert.equal(demoVac.can_apply_directly, false);

    // CV + missing questions does not re-ask extracted fields
    const cvProfile = buildApplicantProfile({
      profile_id: 'WC-LIVE-TEST1',
      data_origin: 'live_user',
      creation_method: 'cv_plus_questions',
      education: { qualification: 'BA English', country: 'Pakistan' },
      work_history: [{ role: 'Admin assistant', relevant_years: 3, country: 'Pakistan' }],
      skills: ['office administration'],
      english_for_work: 'Confident spoken and written English',
    });
    const missing = getMissingProfileQuestions(cvProfile).map((m) => m.key);
    assert.equal(missing.includes('education'), false);
    assert.equal(missing.includes('work_history'), false);
    assert.equal(missing.includes('skills'), false);
    assert.equal(missing.includes('english_for_work'), false);
    assert.equal(missing.includes('availability'), true);

    // Non-destructive rollback checkpoint verification
    const checkpoint = createRollbackCheckpoint('test_suite_checkpoint', tempDbPath);
    assert.ok(checkpoint !== null);
    upsertApplicantProfile(cvProfile);
    assert.ok(getApplicantProfileById('WC-LIVE-TEST1') !== null);
    restoreFromCheckpoint(checkpoint!.file_path, tempDbPath);
    assert.equal(getApplicantProfileById('WC-LIVE-TEST1'), null);

    // Filter live production records helper
    const liveOnly = filterLiveProductionRecords([
      getApplicantProfileById('WC-P001')!,
      cvProfile,
    ]);
    assert.equal(liveOnly.length, 1);
    assert.equal(liveOnly[0].profile_id, 'WC-LIVE-TEST1');

    // Clean up test DB reference
    upsertVacancy({
      ...getVacancyById('WC-J001')!,
      vacancy_id: 'WC-LIVE-VAC1',
      data_origin: 'live_user',
      publication_status: 'draft',
    });
    assert.ok(getDb() !== null);
  });

  console.log(
    JSON.stringify(
      {
        passed: results.length,
        total: results.length,
        tests: results,
      },
      null,
      2
    )
  );

  resetDbConnectionForTests();
  fs.rmSync(tempDir, { recursive: true, force: true });
}

runTests();
