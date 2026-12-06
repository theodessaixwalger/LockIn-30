import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { haptic } from '@/components/daymark/motion';
import {
  cancelSession,
  finishSessionEarly,
  getSession,
  pauseSession,
  resumeSession,
  startSession,
} from '@/database/repositories/sessions';
import { getTask, listTasks, setTaskCompleted } from '@/database/repositories/tasks';
import { useActiveFocus } from './use-active-focus';
import { useQuery } from './use-query';
import { useToday } from './use-today';

export type FocusView = 'setup' | 'running' | 'paused' | 'done' | 'rescue';

/**
 * État du Focus Mode, lu en base : la session en cours (en pause ou non), sinon la dernière session suivie ici une fois
 * terminée (écran de fin), sinon le réglage. Une session Rescue en cours se gère depuis son propre écran.
 */
export function useFocusSession() {
  const db = useSQLiteContext();
  const today = useToday();
  const { session, rescue } = useActiveFocus();
  // La session suivie sur cet écran : terminée, elle laisse place à l'écran de fin.
  const [shownId, setShownId] = useState<number | null>(null);
  useEffect(() => {
    if (session && !rescue) setShownId(session.id);
  }, [session, rescue]);
  const shown = useQuery((d) => (shownId ? getSession(d, shownId) : null), [shownId]);
  const finished = !session && shown?.status === 'completed' ? shown : null;
  const current = session ?? finished;
  const task = useQuery((d) => (current?.task_id ? getTask(d, current.task_id) : null), [current?.task_id]);
  const openTasks = useQuery((d) => listTasks(d, today).filter((t) => !t.completed), [today]);
  const [error, setError] = useState<string | null>(null);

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

  const view: FocusView = session ? (rescue ? 'rescue' : session.paused_at != null ? 'paused' : 'running') : finished ? 'done' : 'setup';

  return {
    view,
    session,
    finished,
    task,
    openTasks,
    error,
    start: (minutes: number, taskId: number | null) =>
      attempt(() => startSession(db, { minutes, taskId }), 'Impossible de démarrer la session. Réessaie.'),
    pause: () => session && attempt(() => pauseSession(db, session.id), 'Impossible de mettre en pause. Réessaie.'),
    resume: () => session && attempt(() => resumeSession(db, session), 'Impossible de reprendre. Réessaie.'),
    finishEarly: () => session && attempt(() => finishSessionEarly(db, session), 'Impossible d’enregistrer la session. Réessaie.'),
    cancel: () => session && attempt(() => cancelSession(db, session.id), 'Impossible d’annuler la session. Réessaie.'),
    completeTask: () => task && attempt(() => setTaskCompleted(db, task.id, true), 'Impossible de cocher la priorité. Réessaie.'),
    reset: () => setShownId(null),
  };
}
