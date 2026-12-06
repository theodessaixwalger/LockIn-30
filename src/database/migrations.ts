import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * Une entrée par version de schéma, appliquée dans l'ordre et notée dans PRAGMA user_version.
 * Ne jamais modifier une migration déjà publiée : en ajouter une à la fin.
 */
export const MIGRATIONS: string[] = [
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
  // v2 : onboarding DAYMARK. Réponses en valeurs stables, deux obstacles, reprise à l'étape enregistrée.
  `
  ALTER TABLE user_profile ADD COLUMN main_obstacles_json TEXT;
  ALTER TABLE user_profile ADD COLUMN daily_availability_minutes INTEGER CHECK (daily_availability_minutes IN (15, 30, 60, 120));
  ALTER TABLE user_profile ADD COLUMN planning_preference TEXT CHECK (planning_preference IN ('morning', 'afternoon', 'evening', 'custom'));
  ALTER TABLE user_profile ADD COLUMN current_onboarding_step INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE user_profile ADD COLUMN onboarding_started INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE user_profile ADD COLUMN completed_at INTEGER;

  -- Les réponses de la v1 étaient des libellés français : converties, ou oubliées si inconnues.
  UPDATE user_profile SET
    main_goal = CASE main_goal
      WHEN 'Gagner en discipline' THEN 'discipline'
      WHEN 'Gagner en productivité' THEN 'productivity'
      WHEN 'Arrêter de procrastiner' THEN 'procrastination'
      WHEN 'Réussir mes études' THEN 'studies'
      WHEN 'Développer mon projet perso' THEN 'personal_project'
    END,
    main_obstacles_json = CASE main_obstacle
      WHEN 'Le manque de motivation' THEN '["lack_of_motivation"]'
      WHEN 'Les distractions' THEN '["distractions"]'
      WHEN 'Trop de temps sur mon téléphone' THEN '["phone_overuse"]'
      WHEN 'Du mal à finir ce que je commence' THEN '["lack_of_consistency"]'
      WHEN 'Le manque d’organisation' THEN '["poor_organization"]'
    END,
    daily_availability_minutes = CASE daily_availability
      WHEN '15 minutes' THEN 15
      WHEN '30 minutes' THEN 30
      WHEN '1 heure' THEN 60
      WHEN '2 heures ou plus' THEN 120
    END,
    planning_preference = CASE
      WHEN planning_time IS NULL THEN NULL
      WHEN planning_time = '07:00' THEN 'morning'
      WHEN planning_time = '13:00' THEN 'afternoon'
      WHEN planning_time = '20:00' THEN 'evening'
      ELSE 'custom'
    END,
    onboarding_started = 1,
    completed_at = CASE WHEN onboarding_completed = 1 THEN updated_at END;

  ALTER TABLE user_profile DROP COLUMN main_obstacle;
  ALTER TABLE user_profile DROP COLUMN daily_availability;
  `,
  // v3 : écrans 07 à 12 (Dashboard.md). Catégorie et durée d'une priorité facultatives, durée réelle des sessions,
  // bilans brouillon ou complétés, sessions Rescue.
  `
  -- SQLite ne sait pas rendre une colonne facultative : la table est reconstruite, ids compris.
  CREATE TABLE daily_tasks_v3 (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT CHECK (category IN ('studies', 'work', 'personal', 'sport', 'other')),
    estimated_duration INTEGER CHECK (estimated_duration > 0),
    task_date TEXT NOT NULL,
    completed INTEGER NOT NULL DEFAULT 0,
    completed_at INTEGER,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
  INSERT INTO daily_tasks_v3 (id, title, description, category, estimated_duration, task_date, completed, completed_at, created_at, updated_at)
    SELECT id, title, description, category, estimated_duration, task_date, completed, completed_at, created_at, updated_at FROM daily_tasks;
  DROP TABLE daily_tasks;
  ALTER TABLE daily_tasks_v3 RENAME TO daily_tasks;
  CREATE INDEX daily_tasks_by_date ON daily_tasks (task_date);

  -- Durée réellement accomplie : celle prévue pour une session allée à son terme, moins pour une session terminée en avance.
  ALTER TABLE focus_sessions ADD COLUMN actual_duration_seconds INTEGER CHECK (actual_duration_seconds >= 0);
  ALTER TABLE focus_sessions ADD COLUMN updated_at INTEGER NOT NULL DEFAULT 0;
  UPDATE focus_sessions SET
    actual_duration_seconds = CASE WHEN status = 'completed' THEN duration_seconds END,
    updated_at = COALESCE(ended_at, paused_at, created_at);

  -- Seul un bilan complet (les deux réponses) compte : les anciens bilans à une seule réponse deviennent des brouillons.
  ALTER TABLE daily_reviews ADD COLUMN status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'completed'));
  UPDATE daily_reviews SET status = 'completed' WHERE accomplishment <> '' AND improvement <> '';

  -- Le minuteur d'un Rescue est une session de focus (focus_session_id) : un seul moteur, un temps compté une fois.
  CREATE TABLE rescue_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER REFERENCES daily_tasks (id) ON DELETE SET NULL,
    original_task_title TEXT NOT NULL,
    first_action TEXT NOT NULL DEFAULT '',
    focus_session_id INTEGER REFERENCES focus_sessions (id),
    planned_duration_seconds INTEGER NOT NULL CHECK (planned_duration_seconds > 0),
    actual_duration_seconds INTEGER CHECK (actual_duration_seconds >= 0),
    started_at INTEGER,
    completed_at INTEGER,
    status TEXT NOT NULL CHECK (status IN ('draft', 'running', 'paused', 'completed', 'cancelled')),
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
  CREATE INDEX rescue_sessions_by_created ON rescue_sessions (created_at);
  -- Un seul Rescue ouvert (brouillon, en cours ou en pause) à la fois.
  CREATE UNIQUE INDEX rescue_sessions_one_open ON rescue_sessions ((status IN ('draft', 'running', 'paused')))
    WHERE status IN ('draft', 'running', 'paused');
  `,
];

/**
 * onInit du SQLiteProvider : réglages de connexion, puis migrations manquantes, chacune dans sa transaction.
 * Clés étrangères coupées le temps des migrations (procédure SQLite pour reconstruire une table : sinon, supprimer
 * l'ancienne déclencherait ON DELETE SET NULL), vérifiées avant chaque validation, puis rétablies.
 */
export async function migrate(db: SQLiteDatabase) {
  db.execSync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = OFF;');
  try {
    const current = db.getFirstSync<{ user_version: number }>('PRAGMA user_version')?.user_version ?? 0;
    MIGRATIONS.slice(current).forEach((sql, i) => {
      db.withTransactionSync(() => {
        db.execSync(sql);
        if (db.getFirstSync('PRAGMA foreign_key_check')) throw new Error(`Migration ${current + i + 1} : clé étrangère invalide.`);
        db.execSync(`PRAGMA user_version = ${current + i + 1}`);
      });
    });
  } finally {
    db.execSync('PRAGMA foreign_keys = ON;');
  }
}
