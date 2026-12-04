import type { SQLiteDatabase } from 'expo-sqlite';
import { write } from '@/database/database';
import type { Profile } from '@/types';

export function getProfile(db: SQLiteDatabase): Profile | null {
  return db.getFirstSync<Profile>(
    'SELECT name, main_goal, main_obstacle, daily_availability, planning_time, onboarding_completed FROM user_profile WHERE id = 1',
  );
}

export type OnboardingAnswers = Omit<Profile, 'onboarding_completed' | 'planning_time'> & { planning_time: string };

/** Fin de l'onboarding : crée ou remplace le profil, ce qui ouvre l'app (garde de app/_layout.tsx). */
export function completeOnboarding(db: SQLiteDatabase, answers: OnboardingAnswers, now = Date.now()) {
  write(
    db,
    `INSERT INTO user_profile (id, name, main_goal, main_obstacle, daily_availability, planning_time, onboarding_completed, created_at, updated_at)
     VALUES (1, ?, ?, ?, ?, ?, 1, ?, ?)
     ON CONFLICT (id) DO UPDATE SET
       name = excluded.name, main_goal = excluded.main_goal, main_obstacle = excluded.main_obstacle,
       daily_availability = excluded.daily_availability, planning_time = excluded.planning_time,
       onboarding_completed = 1, updated_at = excluded.updated_at`,
    answers.name.trim(),
    answers.main_goal,
    answers.main_obstacle,
    answers.daily_availability,
    answers.planning_time,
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

/** « Revoir l'introduction » : les données restent, seul l'onboarding revient. */
export function restartOnboarding(db: SQLiteDatabase, now = Date.now()) {
  write(db, 'UPDATE user_profile SET onboarding_completed = 0, updated_at = ? WHERE id = 1', now);
}
