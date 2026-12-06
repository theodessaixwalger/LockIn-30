import type { SQLiteDatabase } from 'expo-sqlite';
import { write } from '@/database/database';
import { STEP_COUNT, type OnboardingAnswers } from '@/services/onboardingService';
import type { Profile } from '@/types';

export function getProfile(db: SQLiteDatabase): Profile | null {
  return db.getFirstSync<Profile>(
    `SELECT name, main_goal, main_obstacles_json, daily_availability_minutes, planning_preference, planning_time,
            current_onboarding_step, onboarding_started, onboarding_completed, completed_at, created_at
     FROM user_profile WHERE id = 1`,
  );
}

const answerParams = (answers: OnboardingAnswers) =>
  [answers.goal, JSON.stringify(answers.obstacles), answers.minutes, answers.preference, answers.time] as const;

/** Autosave de l'onboarding : chaque réponse et chaque changement d'étape, pour reprendre là où on s'était arrêté. */
export function saveOnboardingProgress(db: SQLiteDatabase, answers: OnboardingAnswers, step: number, now = Date.now()) {
  write(
    db,
    `INSERT INTO user_profile (id, main_goal, main_obstacles_json, daily_availability_minutes, planning_preference, planning_time,
                               current_onboarding_step, onboarding_started, created_at, updated_at)
     VALUES (1, ?, ?, ?, ?, ?, ?, 1, ?, ?)
     ON CONFLICT (id) DO UPDATE SET
       main_goal = excluded.main_goal, main_obstacles_json = excluded.main_obstacles_json,
       daily_availability_minutes = excluded.daily_availability_minutes, planning_preference = excluded.planning_preference,
       planning_time = excluded.planning_time, current_onboarding_step = excluded.current_onboarding_step,
       onboarding_started = 1, updated_at = excluded.updated_at`,
    ...answerParams(answers),
    step,
    now,
    now,
  );
}

/** Fin de l'onboarding, en une écriture : si elle échoue, l'onboarding n'est pas marqué terminé. Ouvre l'app (garde de app/_layout.tsx). */
export function completeOnboarding(db: SQLiteDatabase, answers: OnboardingAnswers, now = Date.now()) {
  write(
    db,
    `INSERT INTO user_profile (id, main_goal, main_obstacles_json, daily_availability_minutes, planning_preference, planning_time,
                               current_onboarding_step, onboarding_started, onboarding_completed, completed_at, created_at, updated_at)
     VALUES (1, ?, ?, ?, ?, ?, ?, 1, 1, ?, ?, ?)
     ON CONFLICT (id) DO UPDATE SET
       main_goal = excluded.main_goal, main_obstacles_json = excluded.main_obstacles_json,
       daily_availability_minutes = excluded.daily_availability_minutes, planning_preference = excluded.planning_preference,
       planning_time = excluded.planning_time, current_onboarding_step = excluded.current_onboarding_step,
       onboarding_started = 1, onboarding_completed = 1, completed_at = excluded.completed_at, updated_at = excluded.updated_at`,
    ...answerParams(answers),
    STEP_COUNT - 1,
    now,
    now,
    now,
  );
}

export function updateProfile(
  db: SQLiteDatabase,
  fields: { name: string; main_goal: string | null; planning_time: string },
  now = Date.now(),
) {
  write(
    db,
    'UPDATE user_profile SET name = ?, main_goal = ?, planning_time = ?, updated_at = ? WHERE id = 1',
    fields.name.trim(),
    fields.main_goal,
    fields.planning_time,
    now,
  );
}

/** « Revoir l'introduction » : les réponses restent (pré-remplies), l'onboarding repart de l'accueil. */
export function restartOnboarding(db: SQLiteDatabase, now = Date.now()) {
  write(db, 'UPDATE user_profile SET onboarding_completed = 0, current_onboarding_step = 0, updated_at = ? WHERE id = 1', now);
}
