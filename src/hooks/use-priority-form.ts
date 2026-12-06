import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import type { CTAState } from '@/components/daymark/cta';
import { haptic } from '@/components/daymark/motion';
import { MAX_DAILY_TASKS } from '@/constants';
import { deleteTask, getTask, listTasks, saveTask } from '@/database/repositories/tasks';
import type { TaskErrors } from '@/services/taskService';
import type { Category } from '@/types';
import { useQuery } from './use-query';
import { useToday } from './use-today';

const SAVE_FAILED = 'Impossible d’enregistrer pour le moment. Ta saisie est conservée : réessaie.';

/**
 * Formulaire de priorité (création ou modification). Les champs partent de la priorité lue au premier rendu : une
 * écriture ailleurs n'écrase jamais la saisie. Enregistrer : chargement, coche, puis retour à la journée ; une erreur
 * SQLite laisse tout en place.
 */
export function usePriorityForm(id: string) {
  const db = useSQLiteContext();
  const router = useRouter();
  const today = useToday();
  const isNew = id === 'new';
  const task = useQuery((d) => (isNew ? null : getTask(d, Number(id))), [id, isNew]);
  const date = task?.task_date ?? today;
  const dayTasks = useQuery((d) => listTasks(d, date), [date]);

  const [initial] = useState(task);
  const [title, setTitle] = useState(initial?.title ?? '');
  const [category, setCategory] = useState<Category | null>(initial?.category ?? null);
  const [minutes, setMinutes] = useState<number | null>(initial?.estimated_duration ?? null);
  const [description, setDescription] = useState(initial?.description ?? '');
  const [state, setState] = useState<CTAState>('idle');
  const [errors, setErrors] = useState<TaskErrors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const leaving = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(leaving.current), []);

  const full = isNew && dayTasks.length >= MAX_DAILY_TASKS;
  // Emplacement de la priorité dans la journée : le suivant pour une création.
  const slot = isNew ? Math.min(dayTasks.length + 1, MAX_DAILY_TASKS) : dayTasks.findIndex((t) => t.id === task?.id) + 1;

  const save = () => {
    if (state !== 'idle') return;
    setState('loading');
    // Une image pour afficher le chargement, puis l'écriture (synchrone).
    requestAnimationFrame(() => {
      try {
        const result = saveTask(db, { title, description, category, estimatedDuration: minutes }, today, task);
        setErrors(result);
        if (Object.keys(result).length) {
          haptic.warn();
          setState('idle');
          return;
        }
      } catch {
        haptic.warn();
        setFailure(SAVE_FAILED);
        setState('idle');
        return;
      }
      setFailure(null);
      haptic.success();
      setState('success');
      leaving.current = setTimeout(() => router.back(), 600);
    });
  };

  const remove = () => {
    if (!task) return;
    Alert.alert('Supprimer cette priorité ?', 'Les sessions de focus déjà faites restent comptées.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          try {
            deleteTask(db, task.id);
          } catch {
            haptic.warn();
            setFailure('Impossible de supprimer pour le moment. Réessaie.');
            return;
          }
          router.back();
        },
      },
    ]);
  };

  return {
    isNew,
    missing: !isNew && !task && state === 'idle',
    full,
    slot,
    count: dayTasks.length,
    fields: { title, category, minutes, description },
    set: {
      title: (value: string) => {
        setTitle(value);
        if (errors.title) setErrors((e) => ({ ...e, title: undefined }));
      },
      category: setCategory,
      minutes: setMinutes,
      description: setDescription,
    },
    state,
    errors,
    failure: failure ?? errors.limit ?? null,
    canSave: title.trim().length > 0 && !full,
    save,
    remove,
  };
}
