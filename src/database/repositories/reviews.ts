import type { SQLiteDatabase } from 'expo-sqlite';
import { write } from '@/database/database';
import { draftStatus, isComplete, isEmpty, sameFields, type ReviewFields } from '@/services/journalService';
import type { Review } from '@/types';

export function getReview(db: SQLiteDatabase, date: string): Review | null {
  return db.getFirstSync<Review>('SELECT * FROM daily_reviews WHERE review_date = ?', date);
}

/** Bilans et brouillons, du plus récent au plus ancien. */
export function listReviews(db: SQLiteDatabase): Review[] {
  return db.getAllSync<Review>('SELECT * FROM daily_reviews ORDER BY review_date DESC');
}

/** Jours avec un bilan complété : les seuls qui comptent dans la progression. */
export function reviewDatesBetween(db: SQLiteDatabase, from: string, to: string): string[] {
  return db
    .getAllSync<{ review_date: string }>(
      "SELECT review_date FROM daily_reviews WHERE status = 'completed' AND review_date BETWEEN ? AND ?",
      from,
      to,
    )
    .map((row) => row.review_date);
}

export function lastCompletedReview(db: SQLiteDatabase): Review | null {
  return db.getFirstSync<Review>("SELECT * FROM daily_reviews WHERE status = 'completed' ORDER BY review_date DESC LIMIT 1");
}

function upsert(db: SQLiteDatabase, date: string, fields: ReviewFields, status: Review['status'], now: number) {
  write(
    db,
    `INSERT INTO daily_reviews (review_date, accomplishment, improvement, mood, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (review_date) DO UPDATE SET
       accomplishment = excluded.accomplishment, improvement = excluded.improvement, mood = excluded.mood,
       status = excluded.status, updated_at = excluded.updated_at`,
    date,
    fields.accomplishment.trim(),
    fields.improvement.trim(),
    fields.mood,
    status,
    now,
    now,
  );
}

/**
 * Sauvegarde automatique du bilan du jour `date`. Rien n'est écrit si rien n'a changé ; une réflexion vide ne crée
 * jamais de ligne, et un brouillon vidé disparaît. Un bilan complété le reste tant qu'il est complet.
 */
export function saveReviewDraft(db: SQLiteDatabase, date: string, fields: ReviewFields, now = Date.now()) {
  const existing = getReview(db, date);
  if (existing && sameFields(existing, fields)) return;
  if (isEmpty(fields)) {
    if (existing) write(db, 'DELETE FROM daily_reviews WHERE id = ?', existing.id);
    return;
  }
  upsert(db, date, fields, draftStatus(existing?.status, fields), now);
}

/** « Enregistrer mon bilan » : complété si les deux réponses sont écrites. Vrai si enregistré. */
export function completeReview(db: SQLiteDatabase, date: string, fields: ReviewFields, now = Date.now()): boolean {
  if (!isComplete(fields)) return false;
  const existing = getReview(db, date);
  if (existing?.status === 'completed' && sameFields(existing, fields)) return true;
  upsert(db, date, fields, 'completed', now);
  return true;
}
