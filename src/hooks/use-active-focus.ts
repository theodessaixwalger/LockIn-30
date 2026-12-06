import { getRescueForSession } from '@/database/repositories/rescue';
import { getActiveSession } from '@/database/repositories/sessions';
import { useQuery } from './use-query';

/** La session en cours (en pause ou non) et, si c'en est un, son Rescue. */
export function useActiveFocus() {
  return useQuery((db) => {
    const session = getActiveSession(db);
    return { session, rescue: session ? getRescueForSession(db, session.id) : null };
  }, []);
}
