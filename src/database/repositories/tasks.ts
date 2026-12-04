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
 * Valide (dont la limite de trois par jour) puis crée la priorité, ou modifie `existing`.
 * Renvoie les erreurs : un objet vide veut dire « enregistrée ».
 */
export function saveTask(db: SQLiteDatabase, input: TaskInput, today: string, existing?: Task | null): TaskErrors {
  const others =
    db.getFirstSync<{ count: number }>(
      'SELECT COUNT(*) AS count FROM daily_tasks WHERE task_date = ? AND id != ?',
      input.date,
      existing?.id ?? -1,
    )?.count ?? 0;
  const errors = validateTask(input, { today, otherTasksOnDate: others, originalDate: existing?.task_date });
  if (Object.keys(errors).length) return errors;

  const now = Date.now();
  const fields = [input.title.trim(), input.description.trim() || null, input.category, input.estimatedDuration, input.date];
  if (existing)
    write(
      db,
      'UPDATE daily_tasks SET title = ?, description = ?, category = ?, estimated_duration = ?, task_date = ?, updated_at = ? WHERE id = ?',
      ...fields,
      now,
      existing.id,
    );
  else
    write(
      db,
      'INSERT INTO daily_tasks (title, description, category, estimated_duration, task_date, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      ...fields,
      now,
      now,
    );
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

/** Les sessions de focus liées gardent leur durée, sans priorité (ON DELETE SET NULL). */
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
