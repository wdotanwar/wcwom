import { importDemoDatasetFromFile } from '@/lib/server/importer';
import { getDb } from '@/lib/server/db';

function main(): void {
  const summary = importDemoDatasetFromFile();
  const db = getDb();
  const counts = {
    profiles: (db.prepare('SELECT COUNT(*) AS c FROM applicant_profiles').get() as { c: number }).c,
    vacancies: (db.prepare('SELECT COUNT(*) AS c FROM vacancies').get() as { c: number }).c,
    cases: (db.prepare('SELECT COUNT(*) AS c FROM assessment_cases').get() as { c: number }).c,
    cases_with_null_actual: (
      db
        .prepare('SELECT COUNT(*) AS c FROM assessment_cases WHERE actual_result_json IS NULL')
        .get() as { c: number }
    ).c,
    orgs: (db.prepare('SELECT COUNT(*) AS c FROM organisation_register').get() as { c: number }).c,
  };

  console.log('=== WORKCIRCLE DEMO DATASET IMPORT SUMMARY ===');
  console.log(JSON.stringify(summary, null, 2));
  console.log('=== DATABASE TABLE COUNTS ===');
  console.log(JSON.stringify(counts, null, 2));
}

main();
