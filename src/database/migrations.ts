import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * Une entrée par version de schéma, appliquée dans l'ordre et notée dans PRAGMA user_version.
 * Ne jamais modifier une migration déjà publiée : en ajouter une à la fin.
 */
const MIGRATIONS: string[] = [
  `
  CREATE TABLE user_profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    name TEXT NOT NULL DEFAULT '',
    main_goal TEXT,
    main_obstacle TEXT,
    daily_availability TEXT,
    planning_time TEXT,
    onboarding_completed INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE daily_tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL CHECK (category IN ('studies', 'work', 'personal', 'sport', 'other')),
    estimated_duration INTEGER NOT NULL CHECK (estimated_duration > 0),
    task_date TEXT NOT NULL,
    completed INTEGER NOT NULL DEFAULT 0,
    completed_at INTEGER,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
  CREATE INDEX daily_tasks_by_date ON daily_tasks (task_date);

  CREATE TABLE focus_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER REFERENCES daily_tasks (id) ON DELETE SET NULL,
    duration_seconds INTEGER NOT NULL CHECK (duration_seconds > 0),
    started_at INTEGER NOT NULL,
    ended_at INTEGER,
    status TEXT NOT NULL CHECK (status IN ('active', 'completed', 'cancelled')),
    paused_at INTEGER,
    paused_ms INTEGER NOT NULL DEFAULT 0,
    rescue_action TEXT,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX focus_sessions_by_start ON focus_sessions (started_at);
  -- Une seule session en cours à la fois.
  CREATE UNIQUE INDEX focus_sessions_one_active ON focus_sessions (status) WHERE status = 'active';

  CREATE TABLE daily_reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    review_date TEXT NOT NULL UNIQUE,
    accomplishment TEXT NOT NULL DEFAULT '',
    improvement TEXT NOT NULL DEFAULT '',
    mood TEXT CHECK (mood IN ('great', 'good', 'average', 'difficult')),
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
  `,
];

/** onInit du SQLiteProvider : réglages de connexion, puis migrations manquantes, chacune dans sa transaction. */
export async function migrate(db: SQLiteDatabase) {
  db.execSync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const current = db.getFirstSync<{ user_version: number }>('PRAGMA user_version')?.user_version ?? 0;
  MIGRATIONS.slice(current).forEach((sql, i) => {
    db.withTransactionSync(() => {
      db.execSync(sql);
      db.execSync(`PRAGMA user_version = ${current + i + 1}`);
    });
  });
}
