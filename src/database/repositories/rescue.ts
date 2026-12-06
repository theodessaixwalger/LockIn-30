import type { SQLiteDatabase } from 'expo-sqlite';
import { RESCUE_MINUTES } from '@/constants';
import { write } from '@/database/database';
import type { RescueSession } from '@/types';
import { isDue } from '@/services/focusService';
import { completeDueSession, getActiveSession, pauseSession, startSession } from './sessions';

/*
 * Un Rescue garde la tâche et la première action ; son minuteur est une session de focus (focus_session_id), créée au
 * démarrage. Pause, reprise, annulation et fin passent par repositories/sessions.ts, qui met les deux lignes à jour
 * ensemble. Un Rescue ne coche ni ne crée jamais de priorité.
 */

/** Le Rescue ouvert (brouillon, en cours ou en pause) : un seul à la fois, garanti par un index unique. */
export function getOpenRescue(db: SQLiteDatabase): RescueSession | null {
  return db.getFirstSync<RescueSession>("SELECT * FROM rescue_sessions WHERE status IN ('draft', 'running', 'paused')");
}

export function getRescue(db: SQLiteDatabase, id: number): RescueSession | null {
  return db.getFirstSync<RescueSession>('SELECT * FROM rescue_sessions WHERE id = ?', id);
}

export function getRescueForSession(db: SQLiteDatabase, focusSessionId: number): RescueSession | null {
  return db.getFirstSync<RescueSession>('SELECT * FROM rescue_sessions WHERE focus_session_id = ?', focusSessionId);
}

export interface RescueDraft {
  taskId: number | null;
  title: string;
  firstAction: string;
}

/** Garde le brouillon (tâche et première action) pour le retrouver à la réouverture. Renvoie son id. */
export function saveRescueDraft(db: SQLiteDatabase, { taskId, title, firstAction }: RescueDraft, now = Date.now()): number {
  const open = getOpenRescue(db);
  if (open && open.status !== 'draft') return open.id;
  if (open) {
    if (open.task_id !== taskId || open.original_task_title !== title.trim() || open.first_action !== firstAction.trim())
      write(
        db,
        'UPDATE rescue_sessions SET task_id = ?, original_task_title = ?, first_action = ?, updated_at = ? WHERE id = ?',
        taskId,
        title.trim(),
        firstAction.trim(),
        now,
        open.id,
      );
    return open.id;
  }
  return write(
    db,
    `INSERT INTO rescue_sessions (task_id, original_task_title, first_action, planned_duration_seconds, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'draft', ?, ?)`,
    taskId,
    title.trim(),
    firstAction.trim(),
    RESCUE_MINUTES * 60,
    now,
    now,
  ).lastInsertRowId;
}

/** Abandon d'un brouillon : rien n'avait commencé. */
export function discardRescueDraft(db: SQLiteDatabase, id: number, now = Date.now()) {
  write(db, "UPDATE rescue_sessions SET status = 'cancelled', updated_at = ? WHERE id = ? AND status = 'draft'", now, id);
}

/** Une session de focus est déjà en cours : le Rescue ne peut pas démarrer (une seule session à la fois). */
export class SessionBusyError extends Error {
  constructor() {
    super('Une session de focus est déjà en cours.');
  }
}

/**
 * Quitter l'écran Rescue pendant les cinq minutes les met en pause : on n'est jamais déclaré « accompli » sans y avoir
 * été. Le temps écoulé pile à ce moment-là termine le Rescue plutôt que de le figer à 00:00. Une session Focus continue.
 */
export function leaveRescue(db: SQLiteDatabase, now = Date.now()) {
  const session = getActiveSession(db);
  if (!session || session.paused_at != null || !getRescueForSession(db, session.id)) return;
  if (isDue(session, now)) completeDueSession(db, now);
  else pauseSession(db, session.id, now);
}

/** Lance les cinq minutes du brouillon : la session de focus et le Rescue démarrent ensemble. */
export function startRescue(db: SQLiteDatabase, rescue: RescueSession, now = Date.now()) {
  if (getActiveSession(db)) throw new SessionBusyError();
  db.withTransactionSync(() => {
    const sessionId = startSession(
      db,
      { minutes: rescue.planned_duration_seconds / 60, taskId: rescue.task_id, rescueAction: rescue.first_action },
      now,
    );
    const { changes } = write(
      db,
      "UPDATE rescue_sessions SET status = 'running', focus_session_id = ?, started_at = ?, updated_at = ? WHERE id = ? AND status = 'draft'",
      sessionId,
      now,
      now,
      rescue.id,
    );
    // Déjà lancé ou abandonné entre-temps : la session tout juste créée est annulée avec la transaction.
    if (!changes) throw new Error('Ce Rescue n’est plus un brouillon.');
  });
}
