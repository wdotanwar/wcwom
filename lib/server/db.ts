import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

export interface MigrationDefinition {
  version: number;
  name: string;
  up: (db: DatabaseSync) => void;
}

export interface CheckpointRecord {
  checkpoint_id: string;
  reason: string;
  file_path: string;
  created_at: string;
}

function getColumnSet(db: DatabaseSync, tableName: string): Set<string> {
  const rows = db.prepare(`PRAGMA table_info(${tableName})`).all() as Array<{ name: string }>;
  return new Set(rows.map((r) => r.name));
}

function addColumnIfMissing(
  db: DatabaseSync,
  tableName: string,
  columnName: string,
  columnDef: string
): void {
  const cols = getColumnSet(db, tableName);
  if (!cols.has(columnName)) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDef}`);
  }
}

const MIGRATIONS: MigrationDefinition[] = [
  {
    version: 1,
    name: '001_phase01_foundation',
    up: (db: DatabaseSync) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS applicant_profiles (
          profile_id TEXT PRIMARY KEY,
          data_origin TEXT NOT NULL CHECK (data_origin IN ('synthetic_demo', 'authorised_research', 'live_user')),
          display_name TEXT,
          demo_ethnic_background TEXT,
          creation_method TEXT NOT NULL DEFAULT 'guided_questions' CHECK (creation_method IN ('cv_upload', 'guided_questions', 'cv_plus_questions')),
          cv_extracted_fields_json TEXT NOT NULL DEFAULT '[]',
          confirmed_by_applicant INTEGER NOT NULL DEFAULT 1,
          area TEXT,
          postcode_district TEXT,
          availability_days_json TEXT NOT NULL DEFAULT '[]',
          availability_start TEXT,
          availability_end TEXT,
          availability_is_fixed INTEGER,
          availability_note TEXT,
          maximum_commute_minutes REAL,
          commute_limit_is_fixed INTEGER,
          maximum_return_travel_cost_gbp REAL,
          travel_cost_limit_is_fixed INTEGER,
          minimum_hourly_pay_gbp REAL,
          minimum_pay_is_fixed INTEGER,
          education_json TEXT NOT NULL DEFAULT '{}',
          work_history_json TEXT NOT NULL DEFAULT '[]',
          skills_json TEXT NOT NULL DEFAULT '[]',
          transferable_skills_json TEXT NOT NULL DEFAULT '[]',
          volunteering_experience_json TEXT NOT NULL DEFAULT '[]',
          english_for_work TEXT,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_profiles_origin ON applicant_profiles(data_origin);
        CREATE INDEX IF NOT EXISTS idx_profiles_postcode ON applicant_profiles(postcode_district);

        CREATE TABLE IF NOT EXISTS vacancies (
          vacancy_id TEXT PRIMARY KEY,
          data_origin TEXT NOT NULL CHECK (data_origin IN ('synthetic_demo', 'authorised_research', 'live_user')),
          source_provider TEXT,
          external_id TEXT,
          status TEXT,
          publication_status TEXT NOT NULL DEFAULT 'sample',
          employer TEXT,
          title TEXT NOT NULL,
          sector TEXT,
          area TEXT,
          location TEXT,
          postcode_district TEXT,
          contract_type TEXT,
          working_days_json TEXT,
          shift_start TEXT,
          shift_end TEXT,
          weekly_hours REAL,
          full_time_reference_hours REAL,
          advertised_hourly_pay_gbp REAL,
          advertised_annual_pay_gbp REAL,
          annual_pay_basis TEXT,
          pay_is_fixed INTEGER,
          minimum_relevant_years REAL,
          essential_skills_json TEXT NOT NULL DEFAULT '[]',
          desirable_skills_json TEXT NOT NULL DEFAULT '[]',
          essential_qualification TEXT,
          english_requirement TEXT,
          source_label TEXT,
          source_notes_json TEXT NOT NULL DEFAULT '[]',
          source_url TEXT,
          application_url TEXT,
          posting_date TEXT,
          expiry_date TEXT,
          last_checked_date TEXT,
          missing_or_conflicting_info_json TEXT NOT NULL DEFAULT '[]',
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_vacancies_origin ON vacancies(data_origin);
        CREATE INDEX IF NOT EXISTS idx_vacancies_pub_status ON vacancies(publication_status);
        CREATE INDEX IF NOT EXISTS idx_vacancies_sector ON vacancies(sector);

        CREATE TABLE IF NOT EXISTS assessment_cases (
          case_id TEXT PRIMARY KEY,
          data_origin TEXT NOT NULL CHECK (data_origin IN ('synthetic_demo', 'authorised_research', 'live_user')),
          profile_id TEXT NOT NULL REFERENCES applicant_profiles(profile_id) ON DELETE RESTRICT,
          vacancy_id TEXT NOT NULL REFERENCES vacancies(vacancy_id) ON DELETE RESTRICT,
          scenario TEXT NOT NULL,
          simulated_journey_minutes REAL,
          simulated_return_travel_cost_gbp REAL,
          expected_primary_pathway TEXT NOT NULL,
          expected_findings_json TEXT NOT NULL DEFAULT '[]',
          actual_result_json TEXT DEFAULT NULL,
          actual_assessment_id TEXT DEFAULT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_cases_origin ON assessment_cases(data_origin);
        CREATE INDEX IF NOT EXISTS idx_cases_profile ON assessment_cases(profile_id);
        CREATE INDEX IF NOT EXISTS idx_cases_vacancy ON assessment_cases(vacancy_id);

        CREATE TABLE IF NOT EXISTS assessment_runs (
          assessment_id TEXT PRIMARY KEY,
          case_id TEXT,
          profile_id TEXT NOT NULL REFERENCES applicant_profiles(profile_id) ON DELETE RESTRICT,
          vacancy_id TEXT NOT NULL REFERENCES vacancies(vacancy_id) ON DELETE RESTRICT,
          data_origin TEXT NOT NULL CHECK (data_origin IN ('synthetic_demo', 'authorised_research', 'live_user')),
          assessed_at TEXT NOT NULL,
          engine_version TEXT NOT NULL,
          ruleset_version TEXT NOT NULL,
          overall_score REAL NOT NULL,
          primary_readiness_pathway TEXT NOT NULL,
          input_snapshot_json TEXT NOT NULL,
          output_json TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_runs_profile_vacancy ON assessment_runs(profile_id, vacancy_id);
        CREATE INDEX IF NOT EXISTS idx_runs_case ON assessment_runs(case_id);
        CREATE INDEX IF NOT EXISTS idx_runs_origin ON assessment_runs(data_origin);

        CREATE TABLE IF NOT EXISTS organisation_register (
          organisation_id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          type TEXT NOT NULL CHECK (type IN ('employer', 'community organisation')),
          website TEXT,
          evidence_status TEXT NOT NULL DEFAULT 'Pending evidence match',
          visibility TEXT NOT NULL DEFAULT 'staff_only' CHECK (visibility IN ('staff_only', 'approved_public')),
          contact_or_branch TEXT,
          contact_date TEXT,
          evidence_reference TEXT,
          agreed_scope TEXT,
          public_display_permission INTEGER NOT NULL DEFAULT 0,
          next_action TEXT,
          employer_vacancy_activity TEXT,
          community_referral_activity TEXT,
          approved_public_name TEXT,
          approved_public_logo_url TEXT,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_orgs_visibility ON organisation_register(visibility);

        CREATE TABLE IF NOT EXISTS import_logs (
          import_id TEXT PRIMARY KEY,
          imported_at TEXT NOT NULL,
          source_file TEXT NOT NULL,
          schema_version TEXT NOT NULL,
          summary_json TEXT NOT NULL
        );
      `);
    },
  },
  {
    version: 2,
    name: '002_phase01_guideline_refinements',
    up: (db: DatabaseSync) => {
      // Non-destructive column check to guarantee safe upgrade from any v1 table state
      addColumnIfMissing(db, 'applicant_profiles', 'cv_source_notes', 'TEXT');
      addColumnIfMissing(db, 'vacancies', 'dedupe_key', 'TEXT');
    },
  },
];

let cachedDb: { db: DatabaseSync; dbPath: string } | null = null;

export function resolveDbPath(): string {
  const override = process.env.WORKCIRCLE_DB_PATH?.trim();
  if (override) {
    return path.resolve(override);
  }
  return path.join(process.cwd(), 'data', 'workcircle.db');
}

export function resolveBackupDir(dbPath: string): string {
  return path.join(path.dirname(dbPath), 'backups');
}

export function createRollbackCheckpoint(reason: string, dbPath = resolveDbPath()): CheckpointRecord | null {
  if (!fs.existsSync(dbPath)) {
    return null;
  }
  const backupDir = resolveBackupDir(dbPath);
  fs.mkdirSync(backupDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const checkpointId = `chk_${stamp}_${crypto.randomBytes(3).toString('hex')}`;
  const backupPath = path.join(backupDir, `${path.basename(dbPath, '.db')}-${checkpointId}.db`);
  fs.copyFileSync(dbPath, backupPath);

  return {
    checkpoint_id: checkpointId,
    reason,
    file_path: backupPath,
    created_at: new Date().toISOString(),
  };
}

export function restoreFromCheckpoint(checkpointFilePath: string, dbPath = resolveDbPath()): void {
  const resolvedCheckpoint = path.resolve(checkpointFilePath);
  const resolvedBackupDir = path.resolve(resolveBackupDir(dbPath));
  if (!resolvedCheckpoint.startsWith(resolvedBackupDir + path.sep)) {
    throw new Error('Invalid checkpoint path: outside backup directory');
  }
  if (!fs.existsSync(resolvedCheckpoint)) {
    throw new Error(`Checkpoint file not found: ${resolvedCheckpoint}`);
  }
  if (cachedDb && cachedDb.dbPath === dbPath) {
    cachedDb.db.close();
    cachedDb = null;
  }
  fs.copyFileSync(resolvedCheckpoint, dbPath);
}

function runMigrations(db: DatabaseSync, dbPath: string): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL,
      checksum TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS migration_checkpoints (
      checkpoint_id TEXT PRIMARY KEY,
      reason TEXT NOT NULL,
      file_path TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const appliedRows = db
    .prepare('SELECT version FROM schema_migrations ORDER BY version ASC')
    .all() as Array<{ version: number }>;
  const applied = new Set(appliedRows.map((r) => r.version));

  const pending = MIGRATIONS.filter((m) => !applied.has(m.version));
  if (pending.length === 0) {
    return;
  }

  // Create a rollback checkpoint before modifying an existing populated database
  const existingUserTables = db
    .prepare(
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT IN ('schema_migrations', 'migration_checkpoints')"
    )
    .all();
  let checkpoint: CheckpointRecord | null = null;
  if (existingUserTables.length > 0) {
    checkpoint = createRollbackCheckpoint(`pre_migration_v${pending[0].version}`, dbPath);
  }

  for (const migration of pending) {
    const checksum = crypto
      .createHash('sha256')
      .update(`${migration.version}:${migration.name}:${migration.up.toString()}`)
      .digest('hex')
      .slice(0, 16);

    db.exec('BEGIN');
    try {
      migration.up(db);
      db.prepare(
        'INSERT INTO schema_migrations (version, name, applied_at, checksum) VALUES (?, ?, ?, ?)'
      ).run(migration.version, migration.name, new Date().toISOString(), checksum);
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  if (checkpoint) {
    db.prepare(
      'INSERT OR IGNORE INTO migration_checkpoints (checkpoint_id, reason, file_path, created_at) VALUES (?, ?, ?, ?)'
    ).run(checkpoint.checkpoint_id, checkpoint.reason, checkpoint.file_path, checkpoint.created_at);
  }
}

export function getDb(): DatabaseSync {
  const dbPath = resolveDbPath();
  if (cachedDb && cachedDb.dbPath === dbPath) {
    return cachedDb.db;
  }

  if (cachedDb) {
    cachedDb.db.close();
    cachedDb = null;
  }

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  runMigrations(db, dbPath);
  cachedDb = { db, dbPath };
  return db;
}

export function resetDbConnectionForTests(): void {
  if (cachedDb) {
    cachedDb.db.close();
    cachedDb = null;
  }
}
