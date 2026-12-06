/**
 * Jours stockés en 'YYYY-MM-DD' au fuseau local, horodatages en ms epoch.
 * Les calculs de jours passent par le calendrier (new Date(a, m, j)) et jamais par +86 400 000 ms,
 * faux les jours de changement d'heure.
 */
const pad = (n: number) => String(n).padStart(2, '0');

const longDate = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
const longDateYear = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const shortWeekday = new Intl.DateTimeFormat('fr-FR', { weekday: 'short' });

export function dayKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Minuit local du jour. */
export function parseDay(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: string, days: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + days));
}

/** Les `count` derniers jours, du plus ancien à `today` inclus. */
export function lastDays(today: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => addDays(today, i - count + 1));
}

/** Bornes [début, fin[ du jour local, en ms epoch. */
export function dayRange(key: string): [number, number] {
  return [parseDay(key).getTime(), parseDay(addDays(key, 1)).getTime()];
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** « Lundi 7 décembre », avec l'année si ce n'est pas celle de `today`. */
export function formatLongDate(key: string, today: string = dayKey()): string {
  const format = key.slice(0, 4) === today.slice(0, 4) ? longDate : longDateYear;
  return capitalize(format.format(parseDay(key)));
}

const monthYear = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' });

/** '2026-12' → « Décembre 2026 ». */
export function formatMonth(month: string): string {
  return capitalize(monthYear.format(parseDay(`${month}-01`)));
}

/** « Lun. » */
export function formatWeekday(key: string): string {
  return capitalize(shortWeekday.format(parseDay(key)));
}

/** « 45 min », « 1 h 30 », « 2 h ». */
export function formatDuration(minutes: number): string {
  const total = Math.round(minutes);
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${pad(m)}` : `${h} h`;
}

/** « 08:30 » → « 8 h 30 ». */
export function formatTime(time: string): string {
  const [h, m] = time.split(':');
  return `${Number(h)} h ${m}`;
}

/** 'HH:MM' → la date `base` à cette heure. */
export function timeToDate(time: string, base: Date = new Date()): Date {
  const [h, m] = time.split(':').map(Number);
  const date = new Date(base);
  date.setHours(h, m, 0, 0);
  return date;
}

export function dateToTime(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function greeting(date: Date = new Date()): string {
  return date.getHours() >= 18 ? 'Bonsoir' : 'Bonjour';
}
