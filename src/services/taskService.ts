import { DESCRIPTION_MAX, MAX_DAILY_TASKS, MAX_TASK_MINUTES } from '@/constants';
import type { Category } from '@/types';

/** Une priorité est créée pour aujourd'hui ; modifiée, elle garde son jour. Catégorie et durée sont facultatives. */
export interface TaskInput {
  title: string;
  description: string;
  category: Category | null;
  /** Minutes. */
  estimatedDuration: number | null;
}

export type TaskErrors = Partial<Record<'title' | 'description' | 'estimatedDuration' | 'limit', string>>;

export const TITLE_MAX = 80;

/** Règles d'une priorité, dont la limite de trois par jour. Vide = valide. */
export function validateTask(input: TaskInput, { otherTasksOnDate }: { otherTasksOnDate: number }): TaskErrors {
  const errors: TaskErrors = {};
  const title = input.title.trim();
  if (!title) errors.title = 'Donne un titre à ta priorité.';
  else if (title.length > TITLE_MAX) errors.title = `${TITLE_MAX} caractères maximum.`;

  if (input.description.trim().length > DESCRIPTION_MAX) errors.description = `${DESCRIPTION_MAX} caractères maximum.`;

  const minutes = input.estimatedDuration;
  if (minutes != null && (!Number.isInteger(minutes) || minutes < 1 || minutes > MAX_TASK_MINUTES))
    errors.estimatedDuration = `Indique une durée entre 1 et ${MAX_TASK_MINUTES} minutes.`;

  if (otherTasksOnDate >= MAX_DAILY_TASKS)
    errors.limit = `Tu as déjà ${MAX_DAILY_TASKS} priorités aujourd’hui. C’est le maximum, pour rester sur l’essentiel.`;
  return errors;
}

/** Minutes saisies au clavier, NaN si le texte n'est pas un entier. */
export function parseMinutes(text: string): number {
  return /^\d{1,4}$/.test(text.trim()) ? Number(text.trim()) : NaN;
}
