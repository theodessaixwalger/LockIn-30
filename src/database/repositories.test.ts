import assert from 'node:assert/strict';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { test } from 'node:test';
import type { SQLiteDatabase } from 'expo-sqlite';
import type { TaskInput } from '@/services/taskService';
import { parseAnswers, type OnboardingAnswers } from '@/services/onboardingService';
import { changes } from './database';
import { migrate, MIGRATIONS } from './migrations';
import { completeOnboarding, getProfile, restartOnboarding, saveOnboardingProgress, updateProfile } from './repositories/profile';
import { getReview, listReviews, reviewDatesBetween, saveReview } from './repositories/reviews';
import {
  cancelSession,
  completeDueSession,
  completedSessionsBetween,
  getActiveSession,
  getSession,
  pauseSession,
  resumeSession,
  startSession,
} from './repositories/sessions';
import { deleteTask, getTask, listTasks, saveTask, setTaskCompleted, taskCountsByDay } from './repositories/tasks';

/** Base SQLite en mémoire (node:sqlite) derrière la part synchrone de l'API expo-sqlite dont se servent les dépôts. */
async function openDb(raw = new DatabaseSync(':memory:')) {
  // node:sqlite renvoie des objets sans prototype : les copier pour les comparer.
  const plain = (row: object) => ({ ...row });
  const db = {
    execSync: (sql: string) => raw.exec(sql),
    runSync: (sql: string, params: SQLInputValue[]) => {
      const result = raw.prepare(sql).run(...params);
      return { changes: Number(result.changes), lastInsertRowId: Number(result.lastInsertRowid) };
    },
    getFirstSync: (sql: string, ...params: SQLInputValue[]) => {
      const row = raw.prepare(sql).get(...params);
      return row ? plain(row) : null;
    },
    getAllSync: (sql: string, ...params: SQLInputValue[]) => raw.prepare(sql).all(...params).map(plain),
    withTransactionSync: (task: () => void) => {
      raw.exec('BEGIN');
      try {
        task();
        raw.exec('COMMIT');
      } catch (error) {
        raw.exec('ROLLBACK');
        throw error;
      }
    },
  } as unknown as SQLiteDatabase;
  await migrate(db);
  return { db, raw };
}

const today = '2026-12-04';
const tomorrow = '2026-12-05';
const MIN = 60_000;
const t0 = new Date(2026, 11, 4, 9).getTime();
const task = (title: string, date = today): TaskInput => ({ title, description: '', category: 'studies', estimatedDuration: 30, date });

test('migrations : rejouables sans erreur, schéma en version 2', async () => {
  const { db, raw } = await openDb();
  await migrate(db);
  assert.equal(raw.prepare('PRAGMA user_version').get()?.user_version, 2);
  assert.equal(raw.prepare('PRAGMA foreign_keys').get()?.foreign_keys, 1);
});

test('migration v2 : les réponses de la v1 sont converties, rien n’est perdu', async () => {
  const raw = new DatabaseSync(':memory:');
  raw.exec(MIGRATIONS[0]);
  raw.exec('PRAGMA user_version = 1');
  raw
    .prepare(
      `INSERT INTO user_profile (id, name, main_goal, main_obstacle, daily_availability, planning_time, onboarding_completed, created_at, updated_at)
       VALUES (1, 'Alex', 'Gagner en discipline', 'Le manque d’organisation', '1 heure', '08:00', 1, 5, 9)`,
    )
    .run();
  const { db } = await openDb(raw);
  assert.deepEqual(getProfile(db), {
    name: 'Alex',
    main_goal: 'discipline',
    main_obstacles_json: '["poor_organization"]',
    daily_availability_minutes: 60,
    planning_preference: 'custom',
    planning_time: '08:00',
    current_onboarding_step: 0,
    onboarding_started: 1,
    onboarding_completed: 1,
    completed_at: 9,
  });
});

const answers: OnboardingAnswers = {
  goal: 'discipline',
  obstacles: ['distractions', 'phone_overuse'],
  minutes: 30,
  preference: 'morning',
  time: '07:00',
};

test('onboarding : sauvegarde à chaque réponse, reprise, fin horodatée', async () => {
  const { db, raw } = await openDb();
  assert.equal(getProfile(db), null);

  saveOnboardingProgress(db, { ...answers, obstacles: [], minutes: null, preference: null, time: null }, 2, 100);
  let profile = getProfile(db)!;
  assert.equal(profile.current_onboarding_step, 2);
  assert.equal(profile.onboarding_started, 1);
  assert.equal(profile.onboarding_completed, 0);
  assert.equal(parseAnswers(profile).goal, 'discipline');

  saveOnboardingProgress(db, answers, 5, 200);
  assert.deepEqual(parseAnswers(getProfile(db)), answers, 'relu tel quel après « fermeture »');
  assert.equal(getProfile(db)?.completed_at, null);

  completeOnboarding(db, answers, 300);
  profile = getProfile(db)!;
  assert.equal(profile.onboarding_completed, 1);
  assert.equal(profile.completed_at, 300);
  assert.equal(raw.prepare('SELECT COUNT(*) AS n FROM user_profile').get()?.n, 1);
});

test('onboarding : une valeur refusée par la base ne marque pas l’onboarding terminé', async () => {
  const { db } = await openDb();
  saveOnboardingProgress(db, answers, 5);
  assert.throws(() => completeOnboarding(db, { ...answers, minutes: 45 as OnboardingAnswers['minutes'] }));
  assert.equal(getProfile(db)?.onboarding_completed, 0);
});

test('profil : réglages, introduction revue sans perte de données', async () => {
  const { db } = await openDb();
  completeOnboarding(db, answers);
  updateProfile(db, { name: ' Alex D. ', main_goal: 'studies', planning_time: '07:30' });
  restartOnboarding(db);
  const profile = getProfile(db)!;
  assert.equal(profile.name, 'Alex D.');
  assert.equal(profile.onboarding_completed, 0);
  assert.equal(profile.current_onboarding_step, 0, 'repart de l’accueil');
  // Les réponses restent, pré-remplies ; l'heure modifiée dans les réglages devient une heure personnalisée.
  assert.deepEqual(parseAnswers(profile), { ...answers, goal: 'studies', preference: 'custom', time: '07:30' });
});

test('priorités : trois par jour, y compris en changeant de jour', async () => {
  const { db } = await openDb();
  for (const title of ['A', 'B', 'C']) assert.deepEqual(saveTask(db, task(title), today), {});
  assert.ok(saveTask(db, task('D'), today).date);
  assert.deepEqual(saveTask(db, task('D', tomorrow), today), {});

  const [d] = listTasks(db, tomorrow);
  assert.ok(saveTask(db, task('D', today), today, d).date, 'déplacer vers un jour complet est refusé');
  assert.equal(getTask(db, d.id)?.task_date, tomorrow);

  // Modifier une priorité d'un jour complet reste possible.
  const [a] = listTasks(db, today);
  assert.deepEqual(saveTask(db, { ...task(' A modifiée '), description: '  notes ' }, today, a), {});
  assert.equal(getTask(db, a.id)?.title, 'A modifiée');
  assert.equal(getTask(db, a.id)?.description, 'notes');
  assert.deepEqual(
    listTasks(db, today).map((t) => t.title),
    ['A modifiée', 'B', 'C'],
  );

  setTaskCompleted(db, a.id, true, 1_000);
  assert.equal(getTask(db, a.id)?.completed, 1);
  assert.equal(getTask(db, a.id)?.completed_at, 1_000);
  assert.deepEqual(
    taskCountsByDay(db, today, tomorrow).sort((x, y) => x.date.localeCompare(y.date)),
    [
      { date: today, planned: 3, completed: 1 },
      { date: tomorrow, planned: 1, completed: 0 },
    ],
  );
  setTaskCompleted(db, a.id, false);
  assert.equal(getTask(db, a.id)?.completed, 0);
  assert.equal(getTask(db, a.id)?.completed_at, null);
});

test('supprimer une priorité garde ses sessions de focus, sans lien', async () => {
  const { db } = await openDb();
  saveTask(db, task('A'), today);
  const [a] = listTasks(db, today);
  const id = startSession(db, { minutes: 25, taskId: a.id }, t0);
  deleteTask(db, a.id);
  assert.equal(getTask(db, a.id), null);
  assert.equal(getSession(db, id)?.task_id, null);
});

test('focus : une session à la fois, pauses, fin à échéance, arrêt jamais compté', async () => {
  const { db, raw } = await openDb();
  const id = startSession(db, { minutes: 25 }, t0);
  assert.equal(startSession(db, { minutes: 50 }, t0 + 1_000), id, 'pas de seconde session en cours');
  assert.throws(() =>
    raw.exec("INSERT INTO focus_sessions (duration_seconds, started_at, status, created_at) VALUES (60, 0, 'active', 0)"),
  );

  pauseSession(db, id, t0 + 10 * MIN);
  const version = changes.version();
  pauseSession(db, id, t0 + 11 * MIN);
  assert.equal(changes.version(), version, 'rien écrit, rien notifié');
  completeDueSession(db, t0 + 60 * MIN);
  assert.equal(getSession(db, id)?.status, 'active', 'une session en pause ne se termine pas');

  resumeSession(db, getSession(db, id)!, t0 + 15 * MIN);
  completeDueSession(db, t0 + 29 * MIN);
  assert.equal(getSession(db, id)?.status, 'active', 'la pause de 5 min repousse la fin');
  completeDueSession(db, t0 + 45 * MIN);
  assert.equal(getSession(db, id)?.status, 'completed');
  assert.equal(getSession(db, id)?.ended_at, t0 + 30 * MIN, 'terminée à son heure de fin réelle');
  completeDueSession(db, t0 + 50 * MIN);

  const stopped = startSession(db, { minutes: 15, rescueAction: 'Ouvrir le cahier' }, t0 + 60 * MIN);
  assert.equal(getSession(db, stopped)?.rescue_action, 'Ouvrir le cahier');
  cancelSession(db, stopped, t0 + 65 * MIN);
  assert.equal(getActiveSession(db), null);
  assert.deepEqual(completedSessionsBetween(db, t0, t0 + 24 * 60 * MIN), [{ started_at: t0, duration_seconds: 1_500 }]);
});

test('bilans : un par jour, modifiable, du plus récent au plus ancien', async () => {
  const { db } = await openDb();
  saveReview(db, '2026-12-03', { accomplishment: 'Hier', improvement: '', mood: 'average' }, 1);
  saveReview(db, today, { accomplishment: ' Chapitre 3 ', improvement: 'Commencer tôt', mood: 'good' }, 2);
  assert.equal(getReview(db, today)?.accomplishment, 'Chapitre 3');
  saveReview(db, today, { accomplishment: 'Chapitres 3 et 4', improvement: '', mood: null }, 3);

  const reviews = listReviews(db);
  assert.deepEqual(
    reviews.map((r) => r.review_date),
    [today, '2026-12-03'],
  );
  assert.equal(reviews[0].accomplishment, 'Chapitres 3 et 4');
  assert.equal(reviews[0].mood, null);
  assert.equal(reviews[0].created_at, 2);
  assert.equal(reviews[0].updated_at, 3);
  assert.deepEqual(reviewDatesBetween(db, '2026-11-28', today).sort(), ['2026-12-03', today]);
});
