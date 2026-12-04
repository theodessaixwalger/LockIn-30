import { MAX_DAILY_TASKS, MAX_TASK_MINUTES } from '@/constants';
import type { Category } from '@/types';

export interface TaskInput {
  title: string;
  description: string;
  category: Category;
  /** Minutes. */
  estimatedDuration: number;
  date: string;
}

export type TaskErrors = Partial<Record<'title' | 'estimatedDuration' | 'date', string>>;

export const TITLE_MAX = 80;

interface Context {
  today: string;
  /** Priorités déjà prévues ce jour-là, sans compter celle qu'on modifie. */
  otherTasksOnDate: number;
  /** Date actuelle de la priorité modifiée : la garder reste permis même si elle est passée. */
  originalDate?: string;
}

/** Règles d'une priorité, dont la limite de trois par jour. Vide = valide. */
export function validateTask(input: TaskInput, { today, otherTasksOnDate, originalDate }: Context): TaskErrors {
  const errors: TaskErrors = {};
  const title = input.title.trim();
  if (!title) errors.title = 'Donne un titre à ta priorité.';
  else if (title.length > TITLE_MAX) errors.title = `${TITLE_MAX} caractères maximum.`;

  const minutes = input.estimatedDuration;
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > MAX_TASK_MINUTES)
    errors.estimatedDuration = `Indique une durée entre 1 et ${MAX_TASK_MINUTES} minutes.`;

  if (input.date < today && input.date !== originalDate) errors.date = 'Choisis aujourd’hui ou un jour à venir.';
  else if (otherTasksOnDate >= MAX_DAILY_TASKS)
    errors.date = `Tu as déjà ${MAX_DAILY_TASKS} priorités ce jour-là. C’est le maximum, pour rester sur l’essentiel.`;
  return errors;
}

/** Minutes saisies au clavier, NaN si le texte n'est pas un entier. */
export function parseMinutes(text: string): number {
  return /^\d{1,4}$/.test(text.trim()) ? Number(text.trim()) : NaN;
}
