import type { SQLiteDatabase } from 'expo-sqlite';
import { write } from '@/database/database';
import { endsAt, isDue, resumed } from '@/services/focusService';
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
    "INSERT INTO focus_sessions (task_id, duration_seconds, started_at, status, rescue_action, created_at) VALUES (?, ?, ?, 'active', ?, ?)",
    taskId,
    Math.round(minutes * 60),
    now,
    rescueAction,
    now,
  ).lastInsertRowId;
}

export function pauseSession(db: SQLiteDatabase, id: number, now = Date.now()) {
  write(db, "UPDATE focus_sessions SET paused_at = ? WHERE id = ? AND status = 'active' AND paused_at IS NULL", now, id);
}

export function resumeSession(db: SQLiteDatabase, session: FocusSession, now = Date.now()) {
  const { paused_at, paused_ms } = resumed(session, now);
  write(db, "UPDATE focus_sessions SET paused_at = ?, paused_ms = ? WHERE id = ? AND status = 'active'", paused_at, paused_ms, session.id);
}

/** Arrêt avant la fin : la session est annulée et ne compte jamais dans les statistiques. */
export function cancelSession(db: SQLiteDatabase, id: number, now = Date.now()) {
  write(db, "UPDATE focus_sessions SET status = 'cancelled', ended_at = ? WHERE id = ? AND status = 'active'", now, id);
}

/**
 * Enregistre comme terminée la session dont le temps est écoulé, à son heure de fin réelle.
 * Sans effet sinon : appelée au lancement, au retour au premier plan et quand le minuteur atteint zéro.
 */
export function completeDueSession(db: SQLiteDatabase, now = Date.now()) {
  const session = getActiveSession(db);
  if (session && isDue(session, now))
    write(db, "UPDATE focus_sessions SET status = 'completed', ended_at = ? WHERE id = ? AND status = 'active'", endsAt(session), session.id);
}

/** Sessions terminées commencées dans [from, to[ (ms epoch). */
export function completedSessionsBetween(db: SQLiteDatabase, from: number, to: number): SessionRow[] {
  return db.getAllSync<SessionRow>(
    "SELECT started_at, duration_seconds FROM focus_sessions WHERE status = 'completed' AND started_at >= ? AND started_at < ?",
    from,
    to,
  );
}
