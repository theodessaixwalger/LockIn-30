import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CTAState } from '@/components/daymark/cta';
import { haptic } from '@/components/daymark/motion';
import { completeReview, getReview, saveReviewDraft } from '@/database/repositories/reviews';
import { isComplete, isEmpty, sameFields } from '@/services/journalService';
import type { Mood } from '@/types';
import { useAutosave } from './use-autosave';
import { useQuery } from './use-query';
import { useToday } from './use-today';

const SAVE_FAILED = 'Impossible d’enregistrer pour le moment. Ton bilan reste à l’écran : réessaie.';
const AUTOSAVE_FAILED = 'La sauvegarde automatique a échoué. Ton texte reste à l’écran.';

/**
 * Bilan d'un jour (`date`, jamais dans le futur). La saisie part de ce qui est enregistré, lu une seule fois et de
 * façon synchrone : rien ne l'écrase ensuite. Elle se sauvegarde seule en brouillon ; « Enregistrer mon bilan » la
 * rend complète, puis revient en arrière. Une erreur SQLite laisse tout en place.
 */
export function useDailyReview(date: string) {
  const db = useSQLiteContext();
  const router = useRouter();
  const today = useToday();
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(date) && date <= today;
  const [initial] = useState(() => (valid ? getReview(db, date) : null));
  const [accomplishment, setAccomplishment] = useState(initial?.accomplishment ?? '');
  const [improvement, setImprovement] = useState(initial?.improvement ?? '');
  const [mood, setMood] = useState<Mood | null>(initial?.mood ?? null);
  const fields = useMemo(() => ({ accomplishment, improvement, mood }), [accomplishment, improvement, mood]);
  const autosave = useAutosave(fields, (value) => {
    if (valid) saveReviewDraft(db, date, value);
  });
  const stored = useQuery((d) => (valid ? getReview(d, date) : null), [date, valid]);
  const [state, setState] = useState<CTAState>('idle');
  const [failure, setFailure] = useState<string | null>(null);
  const leaving = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(leaving.current), []);

  const complete = isComplete(fields);
  const synced = stored ? sameFields(stored, fields) : isEmpty(fields);

  const save = () => {
    if (state !== 'idle' || !complete) return;
    setState('loading');
    // Une image pour afficher le chargement, puis l'écriture (synchrone).
    requestAnimationFrame(() => {
      try {
        completeReview(db, date, fields);
      } catch {
        haptic.warn();
        setFailure(SAVE_FAILED);
        setState('idle');
        return;
      }
      setFailure(null);
      haptic.success();
      setState('success');
      leaving.current = setTimeout(() => router.back(), 700);
    });
  };

  return {
    valid,
    today,
    isToday: date === today,
    fields,
    set: { accomplishment: setAccomplishment, improvement: setImprovement, mood: setMood },
    complete,
    /** Ce que la base contient par rapport à l'écran : en cours d'enregistrement, brouillon, bilan complété. */
    saved: !synced ? (autosave === 'error' ? null : ('pending' as const)) : (stored?.status ?? null),
    state,
    failure: failure ?? (autosave === 'error' && !synced ? AUTOSAVE_FAILED : null),
    save,
  };
}
