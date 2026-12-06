import type { Mood, Review, ReviewStatus } from '@/types';
import { dayKey } from '@/utils/dates';

export interface ReviewFields {
  accomplishment: string;
  improvement: string;
  mood: Mood | null;
}

/** Complet : les deux réponses sont écrites. Seul un bilan complet peut être enregistré comme complété. */
export const isComplete = (fields: ReviewFields) => fields.accomplishment.trim() !== '' && fields.improvement.trim() !== '';

/** Rien d'écrit ni de choisi : une réflexion vide n'est jamais enregistrée. */
export const isEmpty = (fields: ReviewFields) => !fields.accomplishment.trim() && !fields.improvement.trim() && !fields.mood;

export const sameFields = (a: ReviewFields, b: ReviewFields) =>
  a.accomplishment.trim() === b.accomplishment.trim() && a.improvement.trim() === b.improvement.trim() && a.mood === b.mood;

/**
 * Statut après une sauvegarde automatique : un bilan déjà complété le reste tant qu'il est complet ; sinon c'est un
 * brouillon. Seul l'enregistrement explicite fait passer un bilan à « complété ».
 */
export function draftStatus(previous: ReviewStatus | undefined, fields: ReviewFields): ReviewStatus {
  return previous === 'completed' && isComplete(fields) ? 'completed' : 'draft';
}

/** Aperçu sur une ligne : espaces et retours à la ligne réduits, coupé au mot. */
export function preview(text: string, max = 110): string {
  const flat = text.trim().replace(/\s+/g, ' ');
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(' ') > max * 0.6 ? cut.lastIndexOf(' ') : max).trimEnd()}…`;
}

/** Modifié un autre jour que celui de son écriture. */
export const wasEdited = (review: Pick<Review, 'created_at' | 'updated_at'>) =>
  dayKey(new Date(review.updated_at)) !== dayKey(new Date(review.created_at));

/** Mois ('YYYY-MM') des bilans, du plus récent au plus ancien, pour le filtre de l'historique. */
export const monthsOf = (reviews: Pick<Review, 'review_date'>[]) => [...new Set(reviews.map((r) => r.review_date.slice(0, 7)))].sort().reverse();
