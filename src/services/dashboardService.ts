import type { Goal, Obstacle, OnboardingAnswers } from './onboardingService';

/** Phrase d'accompagnement du jour : matin avant 12 h, après-midi avant 18 h, soir ensuite. */
export function momentPhrase(date: Date): string {
  const hour = date.getHours();
  if (hour < 12) return 'Une nouvelle journée commence.';
  if (hour < 18) return 'Continue de construire ton momentum.';
  return 'Chaque effort compte.';
}

const GOAL_PHRASES: Record<Goal, string> = {
  discipline: 'Aujourd’hui, tiens les engagements que tu prends envers toi-même.',
  productivity: 'Concentre ton énergie sur les tâches importantes.',
  procrastination: 'Commence petit, mais commence maintenant.',
  studies: 'Chaque session te rapproche de ton objectif.',
  personal_project: 'Fais avancer ton projet, une action à la fois.',
};

const OBSTACLE_TIPS: Record<Obstacle, string> = {
  lack_of_motivation: 'Pas d’élan ? Coche d’abord la priorité la plus simple.',
  distractions: 'Une session Focus, une seule chose : le reste attendra.',
  phone_overuse: 'Pendant ta session, pose ton téléphone face contre la table.',
  lack_of_consistency: 'Un petit pas chaque jour compte plus qu’un grand pas de temps en temps.',
  poor_organization: 'Choisis tes trois priorités avant de commencer.',
};

/**
 * Personal Focus : la phrase de l'objectif choisi à l'onboarding, et un conseil lié au premier obstacle déclaré.
 * Règles fixes ; rien si la réponse manque.
 */
export function personalFocus({ goal, obstacles }: Pick<OnboardingAnswers, 'goal' | 'obstacles'>) {
  return { phrase: goal ? GOAL_PHRASES[goal] : null, tip: obstacles.length ? OBSTACLE_TIPS[obstacles[0]] : null };
}
