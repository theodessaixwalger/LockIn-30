import type { SQLiteBindValue, SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'lockin30.db';

/*
 * Les lectures sont synchrones et faites au rendu (hooks/use-query.ts). Chaque écriture passe par `write`,
 * qui prévient les écrans abonnés : ils relisent, et toute l'app reste cohérente sans état dupliqué.
 */
let version = 0;
const listeners = new Set<() => void>();

export const changes = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  version: () => version,
};

/** Écriture paramétrée ; prévient les écrans si une ligne a changé. */
export function write(db: SQLiteDatabase, sql: string, ...params: SQLiteBindValue[]) {
  const result = db.runSync(sql, params);
  if (result.changes > 0) {
    version += 1;
    listeners.forEach((listener) => listener());
  }
  return result;
}
