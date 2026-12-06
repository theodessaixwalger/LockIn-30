import { getProfile } from '@/database/repositories/profile';
import { getReview, reviewDatesBetween } from '@/database/repositories/reviews';
import { completedSessionsBetween } from '@/database/repositories/sessions';
import { listTasks, taskCountsByDay } from '@/database/repositories/tasks';
import { parseAnswers } from '@/services/onboardingService';
import { periodStats } from '@/services/progressService';
import { dayKey, dayRange } from '@/utils/dates';
import { useQuery } from './use-query';
import { useToday } from './use-today';

/**
 * Tout ce que montre Today, relu après chaque écriture. Les chiffres du jour viennent du même calcul que Progress
 * (periodStats) : les deux écrans ne peuvent pas se contredire.
 */
export function useDailyDashboard() {
  const today = useToday();
  const data = useQuery(
    (db) => {
      const profile = getProfile(db);
      const [from, to] = dayRange(today);
      const [day] = periodStats(
        [today],
        taskCountsByDay(db, today, today),
        completedSessionsBetween(db, from, to),
        reviewDatesBetween(db, today, today),
        { today, firstDay: profile ? dayKey(new Date(profile.created_at)) : today },
      ).days;
      return { tasks: listTasks(db, today), day, review: getReview(db, today), answers: parseAnswers(profile) };
    },
    [today],
  );
  return { today, ...data };
}
