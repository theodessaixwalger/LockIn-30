import type { FocusSession } from '@/types';

/**
 * Le minuteur se recalcule toujours depuis les horodatages enregistrés, jamais en comptant des ticks :
 * il reste juste après une mise en arrière-plan ou une réouverture de l'app.
 */
type Timing = Pick<FocusSession, 'started_at' | 'duration_seconds' | 'paused_at' | 'paused_ms'>;

/** Fin prévue (ms epoch), décalée de toutes les pauses terminées. */
export function endsAt(session: Timing): number {
  return session.started_at + session.duration_seconds * 1000 + session.paused_ms;
}

/** Temps restant ; figé pendant une pause. */
export function remainingMs(session: Timing, now: number): number {
  return Math.max(0, endsAt(session) - (session.paused_at ?? now));
}

/** Temps de travail accompli, pauses exclues, plafonné à la durée prévue. */
export function elapsedMs(session: Timing, now: number): number {
  return Math.max(0, session.duration_seconds * 1000 - remainingMs(session, now));
}

/** La session tourne et son temps est écoulé. */
export function isDue(session: Timing, now: number): boolean {
  return session.paused_at == null && remainingMs(session, now) === 0;
}

/** Colonnes à écrire pour reprendre une session en pause. */
export function resumed(session: Timing, now: number): Pick<FocusSession, 'paused_at' | 'paused_ms'> {
  if (session.paused_at == null) return { paused_at: null, paused_ms: session.paused_ms };
  return { paused_at: null, paused_ms: session.paused_ms + Math.max(0, now - session.paused_at) };
}

/** « 25:00 », minutes non plafonnées : 90 min → « 90:00 ». */
export function formatClock(ms: number): string {
  const total = Math.ceil(ms / 1000);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}
