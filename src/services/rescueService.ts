import { RESCUE_ACTION_MAX } from '@/constants';
import type { Category } from '@/types';
import { TITLE_MAX } from './taskService';

/** Suggestions prédéfinies de première action ; « Projet » pour Autre et pour une tâche libre. */
const SUGGESTIONS: Record<Exclude<Category, 'other'> | 'project', string> = {
  studies: 'Ouvrir le cours et lire deux pages',
  work: 'Ouvrir le document et commencer l’introduction',
  personal: 'Ranger uniquement mon bureau',
  sport: 'Préparer mes affaires de sport',
  project: 'Ouvrir mon projet et avancer cinq minutes',
};

export function suggestionFor(category: Category | null): string {
  return SUGGESTIONS[category && category !== 'other' ? category : 'project'];
}

export type RescueErrors = Partial<Record<'title' | 'firstAction', string>>;

/** Tâche (priorité ou tâche libre) et première action : de quoi démarrer les cinq minutes. Vide = valide. */
export function validateRescue({ title, firstAction }: { title: string; firstAction: string }): RescueErrors {
  const errors: RescueErrors = {};
  if (!title.trim()) errors.title = 'Écris la tâche que tu repousses.';
  else if (title.trim().length > TITLE_MAX) errors.title = `${TITLE_MAX} caractères maximum.`;
  if (!firstAction.trim()) errors.firstAction = 'Écris une première action, même minuscule.';
  else if (firstAction.trim().length > RESCUE_ACTION_MAX) errors.firstAction = `${RESCUE_ACTION_MAX} caractères maximum.`;
  return errors;
}
