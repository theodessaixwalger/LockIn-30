import type { SQLiteDatabase } from 'expo-sqlite';
import { write } from '@/database/database';
import type { TaskDayRow } from '@/services/progressService';
import { validateTask, type TaskErrors, type TaskInput } from '@/services/taskService';
import type { Task } from '@/types';

/** Dans l'ordre de création : cocher une priorité ne déplace pas les cartes. */
export function listTasks(db: SQLiteDatabase, date: string): Task[] {
  return db.getAllSync<Task>('SELECT * FROM daily_tasks WHERE task_date = ? ORDER BY id', date);
}

export function getTask(db: SQLiteDatabase, id: number): Task | null {
  return db.getFirstSync<Task>('SELECT * FROM daily_tasks WHERE id = ?', id);
}

/**
 * Valide (dont la limite de trois par jour) puis crée la priorité pour `today`, ou modifie `existing`, qui garde son
 * jour. Comptage et écriture dans une transaction. Renvoie les erreurs : un objet vide veut dire « enregistrée ».
 */
export function saveTask(db: SQLiteDatabase, input: TaskInput, today: string, existing?: Task | null, now = Date.now()): TaskErrors {
  const date = existing?.task_date ?? today;
  let errors: TaskErrors = {};
  db.withTransactionSync(() => {
    const others =
      db.getFirstSync<{ count: number }>(
        'SELECT COUNT(*) AS count FROM daily_tasks WHERE task_date = ? AND id != ?',
        date,
        existing?.id ?? -1,
      )?.count ?? 0;
    errors = validateTask(input, { otherTasksOnDate: others });
    if (Object.keys(errors).length) return;

    const fields = [input.title.trim(), input.description.trim() || null, input.category, input.estimatedDuration];
    if (existing)
      write(
        db,
        'UPDATE daily_tasks SET title = ?, description = ?, category = ?, estimated_duration = ?, updated_at = ? WHERE id = ?',
        ...fields,
        now,
        existing.id,
      );
    else
      write(
        db,
        'INSERT INTO daily_tasks (title, description, category, estimated_duration, task_date, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        ...fields,
        date,
        now,
        now,
      );
  });
  return errors;
}

export function setTaskCompleted(db: SQLiteDatabase, id: number, completed: boolean, now = Date.now()) {
  write(
    db,
    'UPDATE daily_tasks SET completed = ?, completed_at = ?, updated_at = ? WHERE id = ?',
    completed ? 1 : 0,
    completed ? now : null,
    now,
    id,
  );
}

/** Les sessions de focus et Rescue liées gardent leur durée, sans priorité (ON DELETE SET NULL). */
export function deleteTask(db: SQLiteDatabase, id: number) {
  write(db, 'DELETE FROM daily_tasks WHERE id = ?', id);
}

/** Priorités prévues et accomplies par jour, de `from` à `to` inclus. */
export function taskCountsByDay(db: SQLiteDatabase, from: string, to: string): TaskDayRow[] {
  return db.getAllSync<TaskDayRow>(
    'SELECT task_date AS date, COUNT(*) AS planned, SUM(completed) AS completed FROM daily_tasks WHERE task_date BETWEEN ? AND ? GROUP BY task_date',
    from,
    to,
  );
}
