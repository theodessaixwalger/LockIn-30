import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { completeOnboarding, getProfile, saveOnboardingProgress } from '@/database/repositories/profile';
import { track } from '@/services/analytics';
import { parseAnswers, resumeStep, type OnboardingAnswers } from '@/services/onboardingService';

const SAVE_ERROR = 'Impossible d’enregistrer ta réponse sur cet appareil. Réessaie.';
const FINISH_ERROR = 'Impossible de finaliser ton profil. Réessaie dans un instant.';

/** Ce que reçoit chaque étape à question. */
export interface StepProps {
  answers: OnboardingAnswers;
  update(patch: Partial<OnboardingAnswers>): void;
  next(): void;
  error: string | null;
}

/**
 * État de l'onboarding : relu en base au lancement (reprise à la dernière étape, réponses restaurées),
 * puis enregistré à chaque réponse et à chaque changement d'étape. Une écriture ratée est signalée, pas ignorée.
 */
export function useOnboarding() {
  const db = useSQLiteContext();
  const [state, setState] = useState(() => {
    const profile = getProfile(db);
    const answers = parseAnswers(profile);
    return { answers, step: resumeStep(profile?.current_onboarding_step ?? 0, answers) };
  });
  const [error, setError] = useState<string | null>(null);

  const save = (next: typeof state) => {
    setState(next);
    try {
      saveOnboardingProgress(db, next.answers, next.step);
      setError(null);
    } catch {
      setError(SAVE_ERROR);
    }
  };

  return {
    ...state,
    error,
    update: (patch: Partial<OnboardingAnswers>) => save({ ...state, answers: { ...state.answers, ...patch } }),
    goTo: (step: number) => save({ ...state, step }),
    /** Vrai si le profil final est enregistré : la garde de app/_layout.tsx ouvre alors l'app. */
    complete: () => {
      try {
        // « Revoir l'introduction » refait l'onboarding : seule la première fin compte.
        const first = !getProfile(db)?.completed_at;
        completeOnboarding(db, state.answers);
        if (first) track('onboarding_completed');
        return true;
      } catch {
        setError(FINISH_ERROR);
        return false;
      }
    },
  };
}
