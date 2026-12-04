import { useSQLiteContext, type SQLiteDatabase } from 'expo-sqlite';
import { useMemo, useSyncExternalStore } from 'react';
import { changes } from '@/database/database';

/**
 * Lecture SQLite synchrone, refaite après chaque écriture de l'app (`write`) ou quand `deps` change.
 * `read` doit seulement lire : une écriture déclencherait un nouveau rendu.
 */
export function useQuery<T>(read: (db: SQLiteDatabase) => T, deps: readonly unknown[]): T {
  const db = useSQLiteContext();
  const version = useSyncExternalStore(changes.subscribe, changes.version);
  // `read` change à chaque rendu : `deps` dit de quoi il dépend vraiment.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => read(db), [db, version, ...deps]);
}
