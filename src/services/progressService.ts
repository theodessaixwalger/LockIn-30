import { dayKey } from '@/utils/dates';

/** Priorités d'un jour : prévues et accomplies. */
export interface TaskDayRow {
  date: string;
  planned: number;
  completed: number;
}

/** Session de focus terminée (les sessions arrêtées ne comptent jamais). */
export interface SessionRow {
  started_at: number;
  duration_seconds: number;
}

export interface DayStats {
  date: string;
  planned: number;
  completed: number;
  sessions: number;
  focusSeconds: number;
  reviewed: boolean;
  /** Accomplies ÷ prévues ; null quand rien n'était prévu : un jour neutre, pas un échec. */
  rate: number | null;
}

export interface PeriodStats {
  days: DayStats[];
  planned: number;
  completed: number;
  sessions: number;
  focusSeconds: number;
  reviews: number;
  /** Régularité : priorités accomplies ÷ prévues sur la période ; null sans priorité prévue. */
  consistency: number | null;
}

/** Statistiques des jours `days` (clés locales), calculées uniquement depuis les données enregistrées. */
export function periodStats(days: string[], tasks: TaskDayRow[], sessions: SessionRow[], reviewDates: string[]): PeriodStats {
  const byDay = new Map<string, DayStats>(
    days.map((date) => [date, { date, planned: 0, completed: 0, sessions: 0, focusSeconds: 0, reviewed: false, rate: null }]),
  );
  for (const row of tasks) {
    const day = byDay.get(row.date);
    if (day) Object.assign(day, { planned: row.planned, completed: row.completed });
  }
  for (const session of sessions) {
    const day = byDay.get(dayKey(new Date(session.started_at)));
    if (!day) continue;
    day.sessions += 1;
    day.focusSeconds += session.duration_seconds;
  }
  for (const date of reviewDates) {
    const day = byDay.get(date);
    if (day) day.reviewed = true;
  }

  const list = [...byDay.values()].map((day) => ({ ...day, rate: day.planned ? day.completed / day.planned : null }));
  const total = (key: 'planned' | 'completed' | 'sessions' | 'focusSeconds') => list.reduce((sum, day) => sum + day[key], 0);
  const planned = total('planned');
  const completed = total('completed');
  return {
    days: list,
    planned,
    completed,
    sessions: total('sessions'),
    focusSeconds: total('focusSeconds'),
    reviews: list.filter((day) => day.reviewed).length,
    consistency: planned ? completed / planned : null,
  };
}
