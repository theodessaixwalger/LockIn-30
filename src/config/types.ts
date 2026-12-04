import type { IllustrationName } from './illustrations';

export interface OnboardingSlide {
  title: string;
  text: string;
  illustration: IllustrationName;
}

export interface OnboardingQuestion {
  /** Champ du profil rempli par la réponse. */
  id: 'goal' | 'obstacle' | 'availability';
  title: string;
  options: string[];
  multiple: boolean;
}

export interface AppConfig {
  name: string;
  slug: string;
  scheme: string;
  version: string;
  bundleId: string;
  /** slides[0] : écran d'accueil ; les suivantes : les trois piliers 3 + 1 + 1, montrés à l'étape d'engagement. */
  onboarding: { slides: OnboardingSlide[]; questions: OnboardingQuestion[] };
}
