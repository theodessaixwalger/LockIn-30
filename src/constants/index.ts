import type { Category, Mood } from '@/types';

export const MAX_DAILY_TASKS = 3;

export const CATEGORY_LABELS: Record<Category, string> = {
  studies: 'Études',
  work: 'Travail',
  personal: 'Personnel',
  sport: 'Sport',
  other: 'Autre',
};

/** Réponses à « Comment s'est passée ta journée ? ». */
export const MOOD_LABELS: Record<Mood, string> = {
  great: 'Géniale',
  good: 'Bonne',
  average: 'Moyenne',
  difficult: 'Difficile',
};

/** Minutes. */
export const TASK_DURATIONS = [5, 15, 30, 45, 60];
export const FOCUS_PRESETS = [15, 25, 50];
export const DEFAULT_FOCUS_MINUTES = 25;
export const MIN_FOCUS_MINUTES = 5;
export const MAX_FOCUS_MINUTES = 120;
export const RESCUE_MINUTES = 5;
export const MAX_TASK_MINUTES = 600;

/** Caractères. */
export const DESCRIPTION_MAX = 240;
export const RESCUE_ACTION_MAX = 180;
/** Longueur maximale de chaque réponse du bilan. */
export const REVIEW_MAX = 1000;

/** Une session terminée en avance n'est enregistrée qu'à partir d'une minute de travail (secondes). */
export const MIN_RECORDED_SECONDS = 60;

export const DEFAULT_PLANNING_TIME = '08:00';
