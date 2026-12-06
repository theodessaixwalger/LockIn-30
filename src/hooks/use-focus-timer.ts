import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Easing, withTiming, type SharedValue } from 'react-native-reanimated';
import { completeDueSession } from '@/database/repositories/sessions';
import { remainingMs } from '@/services/focusService';
import type { FocusSession } from '@/types';

/**
 * Temps restant d'une session, toujours recalculé depuis ses horodatages (focusService) : l'intervalle ne sert qu'à
 * redessiner. `progress` (0 → 1) suit le minuteur pour l'anneau de l'illustration. À zéro, la session est enregistrée
 * comme terminée ; au retour au premier plan, app/_layout.tsx s'en charge aussi. Partagé par Focus et Rescue.
 */
export function useFocusTimer(session: FocusSession | null, progress?: SharedValue<number>) {
  const db = useSQLiteContext();
  const running = session?.status === 'active' && session.paused_at == null;
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (!running) return;
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [running, session?.id]);

  const remaining = session ? remainingMs(session, now) : 0;
  const total = session ? session.duration_seconds * 1000 : 1;

  useEffect(() => {
    if (progress) progress.value = withTiming(1 - remaining / total, { duration: running ? 500 : 300, easing: Easing.linear });
  }, [progress, remaining, total, running]);

  const due = running && remaining === 0;
  useEffect(() => {
    if (!due) return;
    try {
      completeDueSession(db);
    } catch {
      // Base momentanément indisponible : le retour au premier plan finalisera la session.
    }
  }, [due, db]);

  return remaining;
}
