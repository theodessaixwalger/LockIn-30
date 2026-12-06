import { addDays, dayKey, lastDays, parseDay } from '@/utils/dates';

/** Priorités d'un jour : prévues et accomplies. */
export interface TaskDayRow {
  date: string;
  planned: number;
  completed: number;
}

/** Session de focus terminée, Rescue compris (les sessions annulées ne comptent jamais). */
export interface SessionRow {
  started_at: number;
  /** Durée réellement accomplie. */
  seconds: number;
}

export type Period = '7d' | '30d' | 'all';

export interface DayStats {
  date: string;
  planned: number;
  completed: number;
  sessions: number;
  focusSeconds: number;
  /** Bilan complété ce jour-là. */
  reviewed: boolean;
  /** Une action réellement enregistrée : priorité terminée, session terminée ou bilan complété. */
  active: boolean;
  /** Au moins une priorité prévue, toutes terminées. */
  allDone: boolean;
}

export interface PeriodStats {
  days: DayStats[];
  planned: number;
  completed: number;
  sessions: number;
  focusSeconds: number;
  reviews: number;
  activeDays: number;
  /** Priorités terminées ÷ créées ; null sans priorité (« — »). */
  completionRate: number | null;
  /** Jours avec une session terminée ÷ jours écoulés ; null sans jour écoulé. */
  focusRate: number | null;
  /** Jours avec un bilan complété ÷ jours écoulés ; null sans jour écoulé. */
  reviewRate: number | null;
}

/** Jours de la période, du plus ancien à aujourd'hui inclus ; « Tout » part du jour de la première utilisation. */
export function periodDays(period: Period, today: string, firstDay: string): string[] {
  if (period === '7d') return lastDays(today, 7);
  if (period === '30d') return lastDays(today, 30);
  const days: string[] = [];
  for (let day = firstDay < today ? firstDay : today; day <= today; day = addDays(day, 1)) days.push(day);
  return days;
}

/**
 * Statistiques des jours `days` (clés locales), calculées uniquement depuis les données enregistrées.
 * Fréquences Focus et Bilan : un jour d'avant la première utilisation (`firstDay`) n'est pas un jour manqué, et
 * aujourd'hui, pas encore terminé, ne compte (au numérateur comme au dénominateur) que s'il est déjà acquis.
 */
export function periodStats(
  days: string[],
  tasks: TaskDayRow[],
  sessions: SessionRow[],
  reviewDates: string[],
  { today, firstDay }: { today: string; firstDay: string },
): PeriodStats {
  const byDay = new Map(
    days.map((date) => [date, { date, planned: 0, completed: 0, sessions: 0, focusSeconds: 0, reviewed: false }]),
  );
  for (const row of tasks) {
    const day = byDay.get(row.date);
    if (day) Object.assign(day, { planned: row.planned, completed: row.completed });
  }
  for (const session of sessions) {
    const day = byDay.get(dayKey(new Date(session.started_at)));
    if (!day) continue;
    day.sessions += 1;
    day.focusSeconds += session.seconds;
  }
  for (const date of reviewDates) {
    const day = byDay.get(date);
    if (day) day.reviewed = true;
  }

  const list: DayStats[] = [...byDay.values()].map((day) => ({
    ...day,
    active: day.completed > 0 || day.sessions > 0 || day.reviewed,
    allDone: day.planned > 0 && day.completed >= day.planned,
  }));
  const total = (key: 'planned' | 'completed' | 'sessions' | 'focusSeconds') => list.reduce((sum, day) => sum + day[key], 0);
  const planned = total('planned');
  const completed = total('completed');
  const frequency = (qualifies: (day: DayStats) => boolean) => {
    const elapsed = list.filter((day) => day.date >= firstDay && day.date <= today && (day.date < today || qualifies(day)));
    return elapsed.length ? elapsed.filter(qualifies).length / elapsed.length : null;
  };
  return {
    days: list,
    planned,
    completed,
    sessions: total('sessions'),
    focusSeconds: total('focusSeconds'),
    reviews: list.filter((day) => day.reviewed).length,
    activeDays: list.filter((day) => day.active).length,
    completionRate: planned ? completed / planned : null,
    focusRate: frequency((day) => day.sessions > 0),
    reviewRate: frequency((day) => day.reviewed),
  };
}

export interface Bucket {
  /** Premier et dernier jour regroupés. */
  from: string;
  to: string;
  focusSeconds: number;
}

/** Lundi de la semaine de `key`. */
const weekStart = (key: string) => addDays(key, -((parseDay(key).getDay() + 6) % 7));

/**
 * Temps de focus pour le graphique : un point par jour jusqu'à 31 jours, par semaine (du lundi) jusqu'à 26 semaines,
 * par mois au-delà.
 */
export function focusBuckets(days: DayStats[]): { unit: 'day' | 'week' | 'month'; buckets: Bucket[] } {
  const unit = days.length <= 31 ? 'day' : days.length <= 26 * 7 ? 'week' : 'month';
  const keyOf = (date: string) => (unit === 'day' ? date : unit === 'week' ? weekStart(date) : date.slice(0, 7));
  const buckets: Bucket[] = [];
  let current: Bucket | undefined;
  let currentKey = '';
  for (const day of days) {
    const key = keyOf(day.date);
    if (!current || key !== currentKey) {
      current = { from: day.date, to: day.date, focusSeconds: 0 };
      currentKey = key;
      buckets.push(current);
    }
    current.to = day.date;
    current.focusSeconds += day.focusSeconds;
  }
  return { unit, buckets };
}
