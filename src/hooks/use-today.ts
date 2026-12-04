import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { addDays, dayKey, parseDay } from '@/utils/dates';

/** Jour local courant ('YYYY-MM-DD'), mis à jour à minuit et au retour de l'app au premier plan. */
export function useToday(): string {
  const [today, setToday] = useState(() => dayKey());

  useEffect(() => {
    const refresh = () => setToday(dayKey());
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    const timer = setTimeout(refresh, parseDay(addDays(today, 1)).getTime() - Date.now() + 1000);
    return () => {
      subscription.remove();
      clearTimeout(timer);
    };
  }, [today]);

  return today;
}
