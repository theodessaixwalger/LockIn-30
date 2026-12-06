import assert from 'node:assert/strict';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { test } from 'node:test';
import type { SQLiteDatabase } from 'expo-sqlite';
import type { TaskInput } from '@/services/taskService';
import { parseAnswers, type OnboardingAnswers } from '@/services/onboardingService';
import { changes } from './database';
import { migrate, MIGRATIONS } from './migrations';
import { completeOnboarding, getProfile, restartOnboarding, saveOnboardingProgress, updateProfile } from './repositories/profile';
import { discardRescueDraft, getOpenRescue, getRescue, leaveRescue, saveRescueDraft, SessionBusyError, startRescue } from './repositories/rescue';
import { completeReview, getReview, lastCompletedReview, listReviews, reviewDatesBetween, saveReviewDraft } from './repositories/reviews';
import {
  cancelSession,
  canFinishEarly,
  completeDueSession,
  completedSessionsBetween,
  finishSessionEarly,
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
const task = (title: string): TaskInput => ({ title, description: '', category: 'studies', estimatedDuration: 30 });
const count = (raw: DatabaseSync, sql: string) => Number(raw.prepare(sql).get()?.n);

test('migrations : rejouables sans erreur, schéma en version 3', async () => {
  const { db, raw } = await openDb();
  await migrate(db);
  assert.equal(raw.prepare('PRAGMA user_version').get()?.user_version, 3);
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
    created_at: 5,
  });
});

test('migration v3 sur une base remplie : priorités, liens et bilans conservés', async () => {
  const raw = new DatabaseSync(':memory:');
  raw.exec('PRAGMA foreign_keys = ON');
  raw.exec(MIGRATIONS[0]);
  raw.exec(MIGRATIONS[1]);
  raw.exec('PRAGMA user_version = 2');
  raw.exec(`
    INSERT INTO daily_tasks (id, title, description, category, estimated_duration, task_date, completed, completed_at, created_at, updated_at)
    VALUES (7, 'Réviser', 'chap. 3', 'studies', 30, '2026-12-03', 1, 50, 10, 50),
           (9, 'Courir', NULL, 'sport', 45, '2026-12-04', 0, NULL, 20, 20);
    INSERT INTO focus_sessions (task_id, duration_seconds, started_at, ended_at, status, paused_at, paused_ms, created_at)
    VALUES (7, 1500, 100, 1600, 'completed', NULL, 0, 100),
           (9, 900, 2000, 2100, 'cancelled', NULL, 0, 2000),
           (NULL, 600, 3000, NULL, 'active', 3200, 0, 3000);
    INSERT INTO daily_reviews (review_date, accomplishment, improvement, mood, created_at, updated_at)
    VALUES ('2026-12-02', 'Fait', 'Mieux', 'good', 1, 2), ('2026-12-03', 'Fait', '', NULL, 3, 4);
  `);
  const { db } = await openDb(raw);

  assert.deepEqual(
    listTasks(db, '2026-12-03').map(({ id, title, description, category, estimated_duration, completed, completed_at }) => ({
      id,
      title,
      description,
      category,
      estimated_duration,
      completed,
      completed_at,
    })),
    [{ id: 7, title: 'Réviser', description: 'chap. 3', category: 'studies', estimated_duration: 30, completed: 1, completed_at: 50 }],
  );
  // La reconstruction de daily_tasks n'a pas déclenché ON DELETE SET NULL…
  assert.deepEqual(
    raw.prepare('SELECT task_id, status, actual_duration_seconds, updated_at FROM focus_sessions ORDER BY id').all().map((r) => ({ ...r })),
    [
      { task_id: 7, status: 'completed', actual_duration_seconds: 1500, updated_at: 1600 },
      { task_id: 9, status: 'cancelled', actual_duration_seconds: null, updated_at: 2100 },
      { task_id: null, status: 'active', actual_duration_seconds: null, updated_at: 3200 },
    ],
  );
  // … qui reste actif sur la nouvelle table.
  deleteTask(db, 9);
  assert.equal(count(raw, 'SELECT COUNT(*) AS n FROM focus_sessions WHERE task_id IS NULL'), 2);
  // Un ancien bilan à une seule réponse devient un brouillon.
  assert.deepEqual(
    listReviews(db).map((r) => [r.review_date, r.status]),
    [
      ['2026-12-03', 'draft'],
      ['2026-12-02', 'completed'],
    ],
  );
  // La séquence des ids continue après les priorités copiées.
  saveTask(db, task('Nouvelle'), '2026-12-04');
  assert.ok(listTasks(db, '2026-12-04').every((t) => t.id > 9));
});

test('migration : une contrainte violée annule la migration entière', async () => {
  const raw = new DatabaseSync(':memory:');
  raw.exec(MIGRATIONS[0]);
  raw.exec(MIGRATIONS[1]);
  raw.exec('PRAGMA user_version = 2');
  // Clé étrangère orpheline (possible si une ancienne version avait coupé les clés étrangères).
  raw.exec('PRAGMA foreign_keys = OFF');
  raw.exec("INSERT INTO focus_sessions (task_id, duration_seconds, started_at, status, created_at) VALUES (42, 60, 0, 'completed', 0)");
  await assert.rejects(openDb(raw));
  assert.equal(raw.prepare('PRAGMA user_version').get()?.user_version, 2);
  assert.equal(count(raw, "SELECT COUNT(*) AS n FROM sqlite_master WHERE name = 'rescue_sessions'"), 0);
  assert.equal(raw.prepare('PRAGMA foreign_keys').get()?.foreign_keys, 1);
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
  assert.equal(profile.created_at, 100);
  assert.equal(parseAnswers(profile).goal, 'discipline');

  saveOnboardingProgress(db, answers, 5, 200);
  assert.deepEqual(parseAnswers(getProfile(db)), answers, 'relu tel quel après « fermeture »');
  assert.equal(getProfile(db)?.completed_at, null);

  completeOnboarding(db, answers, 300);
  profile = getProfile(db)!;
  assert.equal(profile.onboarding_completed, 1);
  assert.equal(profile.completed_at, 300);
  assert.equal(profile.created_at, 100, 'la première utilisation ne bouge pas');
  assert.equal(count(raw, 'SELECT COUNT(*) AS n FROM user_profile'), 1);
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

test('priorités : trois par jour, créées pour aujourd’hui, modifiées sans changer de jour', async () => {
  const { db } = await openDb();
  for (const title of ['A', 'B', 'C']) assert.deepEqual(saveTask(db, task(title), today), {});
  assert.ok(saveTask(db, task('D'), today).limit);
  assert.equal(listTasks(db, today).length, 3, 'rien d’écrit au-delà de trois');
  assert.deepEqual(saveTask(db, task('D'), tomorrow), {}, 'le lendemain, la journée repart de zéro');

  // Modifier une priorité d'un jour complet reste possible, même un autre jour : elle garde sa date.
  const [a] = listTasks(db, today);
  assert.deepEqual(saveTask(db, { ...task(' A modifiée '), description: '  notes ' }, tomorrow, a), {});
  assert.equal(getTask(db, a.id)?.title, 'A modifiée');
  assert.equal(getTask(db, a.id)?.description, 'notes');
  assert.equal(getTask(db, a.id)?.task_date, today);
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

test('priorités : catégorie et durée facultatives, description limitée', async () => {
  const { db } = await openDb();
  assert.deepEqual(saveTask(db, { title: 'Appeler la banque', description: '', category: null, estimatedDuration: null }, today), {});
  const [t] = listTasks(db, today);
  assert.equal(t.category, null);
  assert.equal(t.estimated_duration, null);
  assert.equal(t.description, null);
  assert.ok(saveTask(db, { ...task('Long'), description: 'x'.repeat(241) }, today).description);
  assert.ok(saveTask(db, { ...task('Zéro'), estimatedDuration: 0 }, today).estimatedDuration);
  assert.equal(listTasks(db, today).length, 1);
});

test('supprimer une priorité garde ses sessions de focus et Rescue, sans lien', async () => {
  const { db } = await openDb();
  saveTask(db, task('A'), today);
  const [a] = listTasks(db, today);
  const id = startSession(db, { minutes: 25, taskId: a.id }, t0);
  const rescue = saveRescueDraft(db, { taskId: a.id, title: 'A', firstAction: 'Ouvrir' }, t0);
  deleteTask(db, a.id);
  assert.equal(getTask(db, a.id), null);
  assert.equal(getSession(db, id)?.task_id, null);
  assert.equal(getRescue(db, rescue)?.task_id, null);
  assert.equal(getRescue(db, rescue)?.original_task_title, 'A');
});

test('focus : une session à la fois, pauses, fin à échéance, annulation jamais comptée', async () => {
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
  const done = getSession(db, id)!;
  assert.equal(done.status, 'completed');
  assert.equal(done.ended_at, t0 + 30 * MIN, 'terminée à son heure de fin réelle');
  assert.equal(done.actual_duration_seconds, 1_500);
  assert.equal(done.updated_at, t0 + 45 * MIN);
  completeDueSession(db, t0 + 50 * MIN);

  const stopped = startSession(db, { minutes: 15 }, t0 + 60 * MIN);
  cancelSession(db, stopped, t0 + 65 * MIN);
  assert.equal(getActiveSession(db), null);
  assert.equal(getSession(db, stopped)?.actual_duration_seconds, null);
  assert.deepEqual(completedSessionsBetween(db, t0, t0 + 24 * 60 * MIN), [{ started_at: t0, seconds: 1_500 }]);
});

test('focus : « Terminer et enregistrer » compte le temps réellement accompli, à partir d’une minute', async () => {
  const { db } = await openDb();
  const id = startSession(db, { minutes: 25 }, t0);
  const early = getSession(db, id)!;
  assert.equal(canFinishEarly(early, t0 + 59_000), false);
  assert.equal(finishSessionEarly(db, early, t0 + 59_000), false, 'moins d’une minute : rien enregistré');
  assert.equal(getSession(db, id)?.status, 'active');

  pauseSession(db, id, t0 + 8 * MIN);
  resumeSession(db, getSession(db, id)!, t0 + 10 * MIN);
  pauseSession(db, id, t0 + 13 * MIN);
  // En pause depuis 13 min : terminer plus tard ne compte pas le temps de pause.
  assert.equal(finishSessionEarly(db, getSession(db, id)!, t0 + 20 * MIN), true);
  const done = getSession(db, id)!;
  assert.equal(done.status, 'completed');
  assert.equal(done.actual_duration_seconds, 11 * 60);
  assert.equal(done.ended_at, t0 + 13 * MIN);
  assert.equal(done.duration_seconds, 25 * 60, 'la durée prévue reste');
  assert.deepEqual(completedSessionsBetween(db, t0, t0 + 60 * MIN), [{ started_at: t0, seconds: 660 }]);
});

test('bilans : brouillon automatique, complété seulement à l’enregistrement, un par jour', async () => {
  const { db, raw } = await openDb();
  saveReviewDraft(db, today, { accomplishment: '  ', improvement: '', mood: null }, 1);
  assert.equal(getReview(db, today), null, 'une réflexion vide ne crée jamais de ligne');

  saveReviewDraft(db, today, { accomplishment: ' Chapitre 3 ', improvement: '', mood: 'good' }, 2);
  assert.equal(getReview(db, today)?.status, 'draft');
  assert.equal(getReview(db, today)?.accomplishment, 'Chapitre 3');
  assert.equal(completeReview(db, today, { accomplishment: 'Chapitre 3', improvement: ' ', mood: 'good' }, 3), false);
  assert.equal(getReview(db, today)?.status, 'draft', 'incomplet : refusé');
  assert.deepEqual(reviewDatesBetween(db, today, today), [], 'un brouillon ne compte pas');

  assert.equal(completeReview(db, today, { accomplishment: 'Chapitre 3', improvement: 'Commencer tôt', mood: 'good' }, 4), true);
  assert.equal(getReview(db, today)?.status, 'completed');
  assert.deepEqual(reviewDatesBetween(db, today, today), [today]);

  // Retouché après coup : reste complété tant qu'il est complet ; vidé d'une réponse, il redevient brouillon.
  saveReviewDraft(db, today, { accomplishment: 'Chapitres 3 et 4', improvement: 'Commencer tôt', mood: 'good' }, 5);
  assert.equal(getReview(db, today)?.status, 'completed');
  saveReviewDraft(db, today, { accomplishment: 'Chapitres 3 et 4', improvement: '', mood: 'good' }, 6);
  assert.equal(getReview(db, today)?.status, 'draft');

  // Rien de changé : rien d'écrit, la date de modification ne bouge pas.
  saveReviewDraft(db, today, { accomplishment: 'Chapitres 3 et 4 ', improvement: '', mood: 'good' }, 7);
  assert.equal(getReview(db, today)?.updated_at, 6);
  assert.equal(getReview(db, today)?.created_at, 2);

  // Un brouillon entièrement vidé disparaît.
  saveReviewDraft(db, today, { accomplishment: '', improvement: '', mood: null }, 8);
  assert.equal(getReview(db, today), null);

  completeReview(db, '2026-12-03', { accomplishment: 'Hier', improvement: 'Dormir', mood: null }, 9);
  saveReviewDraft(db, today, { accomplishment: 'Aujourd’hui', improvement: '', mood: null }, 10);
  assert.deepEqual(
    listReviews(db).map((r) => [r.review_date, r.status]),
    [
      [today, 'draft'],
      ['2026-12-03', 'completed'],
    ],
  );
  assert.equal(lastCompletedReview(db)?.review_date, '2026-12-03');
  assert.equal(count(raw, 'SELECT COUNT(*) AS n FROM daily_reviews'), 2);
});

test('rescue : brouillon gardé, cinq minutes comptées une fois, priorité jamais cochée', async () => {
  const { db, raw } = await openDb();
  saveTask(db, task('Mémoire'), today);
  const [memoire] = listTasks(db, today);

  const id = saveRescueDraft(db, { taskId: memoire.id, title: memoire.title, firstAction: '' }, t0);
  assert.equal(saveRescueDraft(db, { taskId: memoire.id, title: memoire.title, firstAction: ' Ouvrir le plan ' }, t0 + 1), id);
  assert.equal(getOpenRescue(db)?.first_action, 'Ouvrir le plan');
  assert.throws(() =>
    raw.exec(
      "INSERT INTO rescue_sessions (original_task_title, planned_duration_seconds, status, created_at, updated_at) VALUES ('x', 300, 'draft', 0, 0)",
    ),
  );

  // Une session de focus en cours bloque le démarrage, sans rien écrire.
  const focus = startSession(db, { minutes: 25 }, t0);
  assert.throws(() => startRescue(db, getRescue(db, id)!, t0 + MIN), SessionBusyError);
  assert.equal(getRescue(db, id)?.status, 'draft');
  cancelSession(db, focus, t0 + MIN);

  startRescue(db, getRescue(db, id)!, t0 + 2 * MIN);
  let rescue = getRescue(db, id)!;
  assert.equal(rescue.status, 'running');
  const session = getSession(db, rescue.focus_session_id!)!;
  assert.equal(session.duration_seconds, 300);
  assert.equal(session.task_id, memoire.id);
  assert.equal(session.rescue_action, 'Ouvrir le plan');

  // Quitter l'écran met en pause ; reprendre ; le temps de pause décale la fin.
  pauseSession(db, session.id, t0 + 3 * MIN);
  assert.equal(getRescue(db, id)?.status, 'paused');
  completeDueSession(db, t0 + 30 * MIN);
  assert.equal(getRescue(db, id)?.status, 'paused', 'en pause, jamais déclaré accompli');
  resumeSession(db, getSession(db, session.id)!, t0 + 10 * MIN);
  assert.equal(getRescue(db, id)?.status, 'running');
  completeDueSession(db, t0 + 20 * MIN);

  rescue = getRescue(db, id)!;
  assert.equal(rescue.status, 'completed');
  assert.equal(rescue.actual_duration_seconds, 300);
  assert.equal(rescue.completed_at, t0 + 14 * MIN);
  assert.equal(getOpenRescue(db), null);
  assert.equal(getTask(db, memoire.id)?.completed, 0, 'la priorité n’est jamais cochée');
  // Le temps n'existe qu'une fois : dans la session de focus.
  assert.deepEqual(completedSessionsBetween(db, t0, t0 + 60 * MIN), [{ started_at: t0 + 2 * MIN, seconds: 300 }]);
});

test('rescue : tâche libre jamais ajoutée aux priorités, annulation et abandon', async () => {
  const { db } = await openDb();
  const id = saveRescueDraft(db, { taskId: null, title: 'Trier mes mails', firstAction: 'Ouvrir la boîte' }, t0);
  startRescue(db, getRescue(db, id)!, t0);
  assert.deepEqual(listTasks(db, today), []);
  cancelSession(db, getRescue(db, id)!.focus_session_id!, t0 + MIN);
  assert.equal(getRescue(db, id)?.status, 'cancelled');
  assert.equal(getActiveSession(db), null);

  const draft = saveRescueDraft(db, { taskId: null, title: 'Autre', firstAction: '' }, t0 + 2 * MIN);
  assert.notEqual(draft, id);
  discardRescueDraft(db, draft);
  assert.equal(getOpenRescue(db), null);
});

test('rescue : quitter l’écran met en pause, termine à l’échéance, et ne touche jamais une session Focus', async () => {
  const { db } = await openDb();
  const id = saveRescueDraft(db, { taskId: null, title: 'Lire', firstAction: 'Ouvrir le livre' }, t0);
  startRescue(db, getRescue(db, id)!, t0);
  leaveRescue(db, t0 + MIN);
  assert.equal(getRescue(db, id)?.status, 'paused');
  leaveRescue(db, t0 + 2 * MIN);
  assert.equal(getActiveSession(db)?.paused_at, t0 + MIN, 'déjà en pause : rien ne change');
  resumeSession(db, getActiveSession(db)!, t0 + 2 * MIN);
  // Cinq minutes de travail atteintes à t0 + 6 min (une minute de pause) : terminé, pas figé à 00:00.
  leaveRescue(db, t0 + 6 * MIN);
  assert.equal(getRescue(db, id)?.status, 'completed');
  assert.equal(getRescue(db, id)?.actual_duration_seconds, 300);

  const focus = startSession(db, { minutes: 25 }, t0 + 10 * MIN);
  leaveRescue(db, t0 + 11 * MIN);
  assert.equal(getSession(db, focus)?.paused_at, null);
});
