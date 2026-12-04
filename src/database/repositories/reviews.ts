import type { SQLiteDatabase } from 'expo-sqlite';
import { write } from '@/database/database';
import type { Mood, Review } from '@/types';

export function getReview(db: SQLiteDatabase, date: string): Review | null {
  return db.getFirstSync<Review>('SELECT * FROM daily_reviews WHERE review_date = ?', date);
}

/** Du plus récent au plus ancien. */
export function listReviews(db: SQLiteDatabase): Review[] {
  return db.getAllSync<Review>('SELECT * FROM daily_reviews ORDER BY review_date DESC');
}

export function reviewDatesBetween(db: SQLiteDatabase, from: string, to: string): string[] {
  return db
    .getAllSync<{ review_date: string }>('SELECT review_date FROM daily_reviews WHERE review_date BETWEEN ? AND ?', from, to)
    .map((row) => row.review_date);
}

/** Crée ou remplace le bilan du jour `date` (un par jour). */
export function saveReview(
  db: SQLiteDatabase,
  date: string,
  { accomplishment, improvement, mood }: { accomplishment: string; improvement: string; mood: Mood | null },
  now = Date.now(),
) {
  write(
    db,
    `INSERT INTO daily_reviews (review_date, accomplishment, improvement, mood, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT (review_date) DO UPDATE SET
       accomplishment = excluded.accomplishment, improvement = excluded.improvement, mood = excluded.mood, updated_at = excluded.updated_at`,
    date,
    accomplishment.trim(),
    improvement.trim(),
    mood,
    now,
    now,
  );
}
