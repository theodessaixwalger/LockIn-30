import { getProfile } from '@/database/repositories/profile';
import { getReview, lastCompletedReview, reviewDatesBetween } from '@/database/repositories/reviews';
import { completedSessionsBetween } from '@/database/repositories/sessions';
import { listTasks, taskCountsByDay } from '@/database/repositories/tasks';
import { focusBuckets, periodDays, periodStats, type Period } from '@/services/progressService';
import { dayKey, dayRange } from '@/utils/dates';
import { useQuery } from './use-query';
import { useToday } from './use-today';

/** Statistiques de la période, recalculées à chaque changement de période et après chaque écriture. */
export function useProgress(period: Period) {
  const today = useToday();
  return useQuery(
    (db) => {
      const profile = getProfile(db);
      const firstDay = profile ? dayKey(new Date(profile.created_at)) : today;
      const days = periodDays(period, today, firstDay);
      const from = days[0];
      const stats = periodStats(
        days,
        taskCountsByDay(db, from, today),
        completedSessionsBetween(db, dayRange(from)[0], dayRange(today)[1]),
        reviewDatesBetween(db, from, today),
        { today, firstDay },
      );
      return { today, firstDay, stats, chart: focusBuckets(stats.days), lastReview: lastCompletedReview(db) };
    },
    [period, today],
  );
}

/** Détail d'un jour du calendrier : ses priorités et son bilan. */
export function useDayDetail(date: string) {
  return useQuery((db) => ({ tasks: listTasks(db, date), review: getReview(db, date) }), [date]);
}
