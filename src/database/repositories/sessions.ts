import type { SQLiteDatabase } from 'expo-sqlite';
import { MIN_RECORDED_SECONDS } from '@/constants';
import { write } from '@/database/database';
import { elapsedMs, endsAt, isDue, resumed } from '@/services/focusService';
import type { SessionRow } from '@/services/progressService';
import type { FocusSession } from '@/types';

/** La session en cours, en pause ou non (une seule à la fois, garanti par un index unique). */
export function getActiveSession(db: SQLiteDatabase): FocusSession | null {
  return db.getFirstSync<FocusSession>("SELECT * FROM focus_sessions WHERE status = 'active'");
}

export function getSession(db: SQLiteDatabase, id: number): FocusSession | null {
  return db.getFirstSync<FocusSession>('SELECT * FROM focus_sessions WHERE id = ?', id);
}

/** Démarre une session et renvoie son id ; si une autre tourne déjà, renvoie celle-là sans rien créer. */
export function startSession(
  db: SQLiteDatabase,
  { minutes, taskId = null, rescueAction = null }: { minutes: number; taskId?: number | null; rescueAction?: string | null },
  now = Date.now(),
): number {
  const active = getActiveSession(db);
  if (active) return active.id;
  return write(
    db,
    `INSERT INTO focus_sessions (task_id, duration_seconds, started_at, status, rescue_action, created_at, updated_at)
     VALUES (?, ?, ?, 'active', ?, ?, ?)`,
    taskId,
    Math.round(minutes * 60),
    now,
    rescueAction,
    now,
    now,
  ).lastInsertRowId;
}

/* Le Rescue lié à une session (rescue_sessions.focus_session_id) suit chacun de ses changements d'état. */

export function pauseSession(db: SQLiteDatabase, id: number, now = Date.now()) {
  db.withTransactionSync(() => {
    const { changes } = write(
      db,
      "UPDATE focus_sessions SET paused_at = ?, updated_at = ? WHERE id = ? AND status = 'active' AND paused_at IS NULL",
      now,
      now,
      id,
    );
    if (changes)
      write(db, "UPDATE rescue_sessions SET status = 'paused', updated_at = ? WHERE focus_session_id = ? AND status = 'running'", now, id);
  });
}

export function resumeSession(db: SQLiteDatabase, session: FocusSession, now = Date.now()) {
  const { paused_at, paused_ms } = resumed(session, now);
  db.withTransactionSync(() => {
    write(
      db,
      "UPDATE focus_sessions SET paused_at = ?, paused_ms = ?, updated_at = ? WHERE id = ? AND status = 'active'",
      paused_at,
      paused_ms,
      now,
      session.id,
    );
    write(db, "UPDATE rescue_sessions SET status = 'running', updated_at = ? WHERE focus_session_id = ? AND status = 'paused'", now, session.id);
  });
}

/** Annulée : la session ne compte jamais dans les statistiques. */
export function cancelSession(db: SQLiteDatabase, id: number, now = Date.now()) {
  db.withTransactionSync(() => {
    write(db, "UPDATE focus_sessions SET status = 'cancelled', ended_at = ?, updated_at = ? WHERE id = ? AND status = 'active'", now, now, id);
    write(
      db,
      "UPDATE rescue_sessions SET status = 'cancelled', updated_at = ? WHERE focus_session_id = ? AND status IN ('running', 'paused')",
      now,
      id,
    );
  });
}

/** Termine la session et son éventuel Rescue avec la durée réellement accomplie. */
function complete(db: SQLiteDatabase, session: FocusSession, endedAt: number, seconds: number, now: number) {
  db.withTransactionSync(() => {
    write(
      db,
      "UPDATE focus_sessions SET status = 'completed', ended_at = ?, actual_duration_seconds = ?, updated_at = ? WHERE id = ? AND status = 'active'",
      endedAt,
      seconds,
      now,
      session.id,
    );
    write(
      db,
      `UPDATE rescue_sessions SET status = 'completed', actual_duration_seconds = ?, completed_at = ?, updated_at = ?
       WHERE focus_session_id = ? AND status IN ('running', 'paused')`,
      seconds,
      endedAt,
      now,
      session.id,
    );
  });
}

/**
 * Enregistre comme terminée la session dont le temps est écoulé, à son heure de fin réelle.
 * Sans effet sinon : appelée au lancement, au retour au premier plan et quand le minuteur atteint zéro.
 */
export function completeDueSession(db: SQLiteDatabase, now = Date.now()) {
  const session = getActiveSession(db);
  if (session && isDue(session, now)) complete(db, session, endsAt(session), session.duration_seconds, now);
}

/** Le travail accompli suffit-il pour enregistrer une fin anticipée ? En dessous, seule l'annulation est proposée. */
export function canFinishEarly(session: FocusSession, now = Date.now()) {
  return elapsedMs(session, now) >= MIN_RECORDED_SECONDS * 1000;
}

/** « Terminer et enregistrer » avant la fin : la session compte pour le temps réellement accompli. Vrai si enregistrée. */
export function finishSessionEarly(db: SQLiteDatabase, session: FocusSession, now = Date.now()): boolean {
  if (session.status !== 'active' || !canFinishEarly(session, now)) return false;
  complete(db, session, Math.min(session.paused_at ?? now, endsAt(session)), Math.floor(elapsedMs(session, now) / 1000), now);
  return true;
}

/** Dernière session terminée ou annulée : l'écran de fin l'affiche. */
export function getLastEndedSession(db: SQLiteDatabase): FocusSession | null {
  return db.getFirstSync<FocusSession>("SELECT * FROM focus_sessions WHERE status != 'active' ORDER BY id DESC LIMIT 1");
}

/** Sessions terminées commencées dans [from, to[ (ms epoch), pour leur durée réelle. */
export function completedSessionsBetween(db: SQLiteDatabase, from: number, to: number): SessionRow[] {
  return db.getAllSync<SessionRow>(
    `SELECT started_at, COALESCE(actual_duration_seconds, duration_seconds) AS seconds FROM focus_sessions
     WHERE status = 'completed' AND started_at >= ? AND started_at < ?`,
    from,
    to,
  );
}

