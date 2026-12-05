/**
 * Onboarding DAYMARK (Style.md, parties 6 et 8) : choix proposés, validation des réponses lues en base,
 * étape de reprise et résumé final. Logique pure, testée dans onboardingService.test.ts.
 */

export const STEP_COUNT = 6;

export const GOALS = [
  { value: 'discipline', title: 'Devenir plus discipliné', description: 'Tenir mes engagements chaque jour.' },
  { value: 'productivity', title: 'Être plus productif', description: 'Mieux organiser mes journées.' },
  { value: 'procrastination', title: 'Arrêter de procrastiner', description: 'Passer à l’action sans attendre.' },
  { value: 'studies', title: 'Réussir mes études', description: 'Apprendre et avancer efficacement.' },
  { value: 'personal_project', title: 'Développer mon projet', description: 'Construire quelque chose qui compte.' },
] as const;

export const OBSTACLES = [
  { value: 'lack_of_motivation', title: 'Manque de motivation', description: 'Difficile de me mettre en mouvement.' },
  { value: 'distractions', title: 'Distractions', description: 'Je perds facilement ma concentration.' },
  { value: 'phone_overuse', title: 'Téléphone', description: 'Je passe trop de temps à scroller.' },
  { value: 'lack_of_consistency', title: 'Manque de régularité', description: 'Je commence, mais je ne termine pas.' },
  { value: 'poor_organization', title: 'Organisation', description: 'Je ne sais pas toujours par où commencer.' },
] as const;

export const MAX_OBSTACLES = 2;

export const DURATIONS = [
  { value: 15, amount: '15', unit: 'MIN', label: '15 min', summary: '15 minutes par jour', description: 'Un petit pas chaque jour.' },
  { value: 30, amount: '30', unit: 'MIN', label: '30 min', summary: '30 minutes par jour', description: 'Un équilibre facile à intégrer.' },
  { value: 60, amount: '1', unit: 'HEURE', label: '1 h', summary: '1 heure par jour', description: 'Un vrai temps pour avancer.' },
  { value: 120, amount: '2+', unit: 'HEURES', label: '2 h +', summary: '2 heures ou plus par jour', description: 'Un engagement plus important.' },
] as const;

export const RHYTHMS = [
  { value: 'morning', title: 'Le matin', description: 'Commencer la journée avec une vision claire.', time: '07:00' },
  { value: 'afternoon', title: 'L’après-midi', description: 'Faire le point et reprendre le contrôle.', time: '13:00' },
  { value: 'evening', title: 'Le soir', description: 'Préparer demain avant de terminer la journée.', time: '20:00' },
] as const;

export type Goal = (typeof GOALS)[number]['value'];
export type Obstacle = (typeof OBSTACLES)[number]['value'];
export type Minutes = (typeof DURATIONS)[number]['value'];
export type Rhythm = (typeof RHYTHMS)[number]['value'];
export type Preference = Rhythm | 'custom';

export interface OnboardingAnswers {
  goal: Goal | null;
  obstacles: Obstacle[];
  minutes: Minutes | null;
  preference: Preference | null;
  /** 'HH:mm', 24 h. */
  time: string | null;
}

/** Colonnes du profil lues pour reprendre l'onboarding. */
export interface OnboardingRow {
  main_goal: string | null;
  main_obstacles_json: string | null;
  daily_availability_minutes: number | null;
  planning_preference: string | null;
  planning_time: string | null;
  current_onboarding_step: number;
}

export const EMPTY_ANSWERS: OnboardingAnswers = { goal: null, obstacles: [], minutes: null, preference: null, time: null };

const pick = <T extends { value: unknown }>(options: readonly T[], value: unknown): T | undefined =>
  options.find((option) => option.value === value);

export function isValidTime(value: unknown): value is string {
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

/** Obstacles enregistrés en JSON : valeurs connues seulement, sans doublon, deux au plus. */
export function parseObstacles(json: string | null): Obstacle[] {
  let raw: unknown;
  try {
    raw = JSON.parse(json ?? '[]');
  } catch {
    return [];
  }
  if (!Array.isArray(raw)) return [];
  const known = raw.filter((value): value is Obstacle => !!pick(OBSTACLES, value));
  return [...new Set(known)].slice(0, MAX_OBSTACLES);
}

/** La base est lue comme une source non fiable : une valeur inconnue redevient « pas encore répondu ». */
export function parseAnswers(row: OnboardingRow | null): OnboardingAnswers {
  if (!row) return EMPTY_ANSWERS;
  const time = isValidTime(row.planning_time) ? row.planning_time : null;
  const rhythm = pick(RHYTHMS, row.planning_preference);
  // Un moment suggéré n'est cohérent qu'avec son heure : sinon, l'heure a été choisie à la main.
  const preference: Preference | null = !time ? null : rhythm && rhythm.time === time ? rhythm.value : 'custom';
  return {
    goal: pick(GOALS, row.main_goal)?.value ?? null,
    obstacles: parseObstacles(row.main_obstacles_json),
    minutes: pick(DURATIONS, row.daily_availability_minutes)?.value ?? null,
    preference,
    time,
  };
}

/** L'étape a sa réponse : son bouton « Continuer » est actif. */
export function isStepComplete(step: number, answers: OnboardingAnswers): boolean {
  switch (step) {
    case 1:
      return answers.goal !== null;
    case 2:
      return answers.obstacles.length > 0;
    case 3:
      return answers.minutes !== null;
    case 4:
      return answers.preference !== null && isValidTime(answers.time);
    default:
      return true;
  }
}

/** Reprise : l'étape enregistrée, mais jamais au-delà de la première question sans réponse. */
export function resumeStep(saved: number, answers: OnboardingAnswers): number {
  const step = Number.isInteger(saved) ? Math.min(Math.max(saved, 0), STEP_COUNT - 1) : 0;
  for (let i = 1; i < step; i++) if (!isStepComplete(i, answers)) return i;
  return step;
}

/** Ajoute ou retire un obstacle ; un troisième est refusé et la sélection reste inchangée. */
export function toggleObstacle(current: Obstacle[], value: Obstacle): { obstacles: Obstacle[]; rejected: boolean } {
  if (current.includes(value)) return { obstacles: current.filter((v) => v !== value), rejected: false };
  if (current.length >= MAX_OBSTACLES) return { obstacles: current, rejected: true };
  return { obstacles: [...current, value], rejected: false };
}

export function selectionCount(count: number): string {
  return `${count} / ${MAX_OBSTACLES} sélectionné${count > 1 ? 's' : ''}`;
}

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** Le récapitulatif de l'écran final, tiré des réponses enregistrées. */
export function summarize(answers: OnboardingAnswers) {
  const obstacles = answers.obstacles.map((value, i) => {
    const title = pick(OBSTACLES, value)!.title;
    return i === 0 ? title : lowerFirst(title);
  });
  const rhythm = pick(RHYTHMS, answers.preference);
  const moment = rhythm ? rhythm.title : answers.preference === 'custom' ? 'Horaire personnalisé' : null;
  return {
    goal: pick(GOALS, answers.goal)?.title ?? '—',
    obstacles: obstacles.length ? obstacles.join(' et ') : '—',
    minutes: pick(DURATIONS, answers.minutes)?.summary ?? '—',
    planning: moment && answers.time ? `${moment} — ${answers.time}` : '—',
  };
}
