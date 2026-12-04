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
  great: 'Excellente',
  good: 'Bonne',
  average: 'Moyenne',
  difficult: 'Difficile',
};

/** Minutes. */
export const TASK_DURATIONS = [5, 15, 30, 45, 60];
export const FOCUS_PRESETS = [15, 25, 50];
export const RESCUE_MINUTES = 5;
export const CONTINUE_MINUTES = 25;
export const MAX_FOCUS_MINUTES = 180;
export const MAX_TASK_MINUTES = 600;

export const DEFAULT_PLANNING_TIME = '08:00';
