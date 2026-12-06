import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, BackHandler } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { haptic } from '@/components/daymark/motion';
import {
  discardRescueDraft,
  getOpenRescue,
  getRescue,
  leaveRescue,
  saveRescueDraft,
  SessionBusyError,
  startRescue,
} from '@/database/repositories/rescue';
import { cancelSession, pauseSession, resumeSession, startSession } from '@/database/repositories/sessions';
import { getTask, listTasks } from '@/database/repositories/tasks';
import { suggestionFor, validateRescue } from '@/services/rescueService';
import { useActiveFocus } from './use-active-focus';
import { useAutosave } from './use-autosave';
import { useQuery } from './use-query';
import { useToday } from './use-today';

export type RescueView = 'identify' | 'simplify' | 'busy' | 'launching' | 'running' | 'paused' | 'success';

/** Les anneaux s'alignent et le noyau s'allume (RescueCore) avant que le minuteur démarre. */
const LAUNCH_MS = 1600;
const SAVE_FAILED = 'Impossible d’enregistrer pour le moment. Ta saisie est conservée : réessaie.';

/**
 * Rescue Mode : Identify → Simplify → Start → Success. La saisie part du Rescue ouvert (lu une seule fois) et se
 * garde en brouillon ; les cinq minutes sont une session de focus (un seul minuteur). Quitter l'écran les met en pause.
 */
export function useRescueSession() {
  const db = useSQLiteContext();
  const router = useRouter();
  const today = useToday();
  const reduced = useReducedMotion();
  const { session, rescue: live } = useActiveFocus();
  const openTasks = useQuery((d) => listTasks(d, today).filter((t) => !t.completed), [today]);

  const [initial] = useState(() => getOpenRescue(db));
  const [step, setStep] = useState<'identify' | 'simplify'>(initial ? 'simplify' : 'identify');
  // null : tâche libre, jamais ajoutée aux priorités.
  const [taskId, setTaskId] = useState<number | null>(initial ? initial.task_id : (openTasks[0]?.id ?? null));
  const [freeTitle, setFreeTitle] = useState(initial && initial.task_id == null ? initial.original_task_title : '');
  const [firstAction, setFirstAction] = useState(initial?.first_action ?? '');
  const task = useQuery((d) => (taskId != null ? getTask(d, taskId) : null), [taskId]);
  const title = taskId != null ? (task?.title ?? '') : freeTitle;
  const errors = validateRescue({ title, firstAction });

  // Brouillon gardé pendant l'étape Simplify ; plus rien une fois le Rescue abandonné.
  const discarded = useRef(false);
  const form = useMemo(() => ({ step, taskId, title, firstAction }), [step, taskId, title, firstAction]);
  const autosave = useAutosave(form, (value) => {
    if (!discarded.current && value.step === 'simplify') saveRescueDraft(db, value);
  });

  // Le Rescue suivi sur cet écran : terminé, il laisse place à l'écran de réussite.
  const [shownId, setShownId] = useState<number | null>(null);
  useEffect(() => {
    if (live) setShownId(live.id);
  }, [live]);
  const shown = useQuery((d) => (shownId ? getRescue(d, shownId) : null), [shownId]);
  const completed = !live && shown?.status === 'completed' ? shown : null;

  const [launching, setLaunching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const launchTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const view: RescueView = live
    ? session?.paused_at != null
      ? 'paused'
      : 'running'
    : completed
      ? 'success'
      : launching
        ? 'launching'
        : session
          ? 'busy'
          : step;

  const attempt = (action: () => unknown, message: string) => {
    try {
      action();
      setError(null);
      return true;
    } catch {
      haptic.warn();
      setError(message);
      return false;
    }
  };

  // Quitter l'écran (retour, geste, autre onglet) : les cinq minutes se mettent en pause, un lancement s'interrompt.
  useFocusEffect(
    useCallback(
      () => () => {
        clearTimeout(launchTimer.current);
        setLaunching(false);
        try {
          leaveRescue(db);
        } catch {
          // Base indisponible : le minuteur continue, le Rescue reste repris à la réouverture.
        }
      },
      [db],
    ),
  );

  // Android : le bouton retour revient de Simplify à Identify.
  useFocusEffect(
    useCallback(() => {
      if (view !== 'simplify') return;
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        setStep('identify');
        return true;
      });
      return () => subscription.remove();
    }, [view]),
  );

  const launch = () => {
    if (launching || errors.title || errors.firstAction) return;
    let id = 0;
    if (!attempt(() => (id = saveRescueDraft(db, { taskId, title, firstAction })), SAVE_FAILED)) return;
    setLaunching(true);
    launchTimer.current = setTimeout(
      () => {
        try {
          const rescue = getRescue(db, id);
          if (rescue?.status === 'draft') startRescue(db, rescue);
          haptic.tap();
        } catch (e) {
          haptic.warn();
          // Une session Focus a démarré entre-temps : l'écran l'indique (vue « busy »).
          if (!(e instanceof SessionBusyError)) setError('Impossible de démarrer. Réessaie.');
        }
        setLaunching(false);
      },
      reduced ? 0 : LAUNCH_MS,
    );
  };

  return {
    view,
    openTasks,
    taskId,
    task,
    title,
    freeTitle,
    firstAction,
    errors,
    suggestion: suggestionFor(task?.category ?? null),
    error: error ?? (autosave === 'error' ? 'Le brouillon n’a pas pu être gardé. Ta saisie reste à l’écran.' : null),
    session,
    live,
    completed,
    set: { taskId: setTaskId, freeTitle: setFreeTitle, firstAction: setFirstAction },
    back: () => (view === 'simplify' ? setStep('identify') : router.back()),
    identify: () => {
      if (!errors.title && attempt(() => saveRescueDraft(db, { taskId, title, firstAction }), SAVE_FAILED)) setStep('simplify');
    },
    launch,
    pause: () => session && attempt(() => pauseSession(db, session.id), 'Impossible de mettre en pause. Réessaie.'),
    resume: () => session && attempt(() => resumeSession(db, session), 'Impossible de reprendre. Réessaie.'),
    cancel: () =>
      Alert.alert('Annuler ce Rescue ?', 'Ces minutes ne seront pas comptées. Ta tâche et ta première action restent prêtes.', [
        { text: 'Continuer', style: 'cancel' },
        {
          text: 'Annuler le Rescue',
          style: 'destructive',
          onPress: () => session && attempt(() => cancelSession(db, session.id), 'Impossible d’annuler. Réessaie.'),
        },
      ]),
    discard: () =>
      Alert.alert('Abandonner ce Rescue ?', 'Ta tâche et ta première action ne seront pas gardées.', [
        { text: 'Garder', style: 'cancel' },
        {
          text: 'Abandonner',
          style: 'destructive',
          onPress: () => {
            discarded.current = true;
            const done = attempt(() => {
              const open = getOpenRescue(db);
              if (open?.status === 'draft') discardRescueDraft(db, open.id);
            }, 'Impossible d’abandonner pour le moment. Réessaie.');
            if (done) router.back();
            else discarded.current = false;
          },
        },
      ]),
    /** « Continuer à avancer » : une session Focus sur la même tâche, sans jamais la cocher. */
    continueWith: (minutes: number) => {
      if (completed && attempt(() => startSession(db, { minutes, taskId: completed.task_id }), 'Impossible de démarrer la session. Réessaie.'))
        router.dismissTo('/focus');
    },
    home: () => router.dismissTo('/'),
  };
}
