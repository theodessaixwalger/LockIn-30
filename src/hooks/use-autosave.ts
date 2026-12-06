import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

export type AutosaveStatus = 'idle' | 'saved' | 'error';

/**
 * Sauvegarde automatique : `save` part environ 800 ms après la dernière modification de `value`, et tout de suite quand
 * l'écran se ferme ou que l'app quitte le premier plan. Un échec (exception) laisse la saisie à l'écran ; la
 * sauvegarde est retentée à la modification suivante et à la fermeture. `value` garde son identité tant qu'elle ne
 * change pas (useMemo) : la valeur de départ, lue en base, n'est jamais réécrite.
 */
export function useAutosave<T>(value: T, save: (value: T) => void, delay = 800) {
  const [status, setStatus] = useState<AutosaveStatus>('idle');
  const initial = useRef(value);
  const pending = useRef<(() => void) | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const flush = useCallback(() => {
    clearTimeout(timer.current);
    const job = pending.current;
    if (!job) return;
    try {
      job();
      pending.current = null;
      setStatus('saved');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    if (value === initial.current) return;
    pending.current = () => save(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, delay);
    // `save` est recréé à chaque rendu : seule une nouvelle valeur déclenche une sauvegarde.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, delay, flush]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') flush();
    });
    return () => {
      subscription.remove();
      flush();
    };
  }, [flush]);

  return status;
}
