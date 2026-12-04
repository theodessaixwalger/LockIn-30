/** Textes du squelette d'onboarding (français, tutoiement). Ceux propres à l'app sont dans src/config/app.ts. */
export const texts = {
  onboarding: {
    next: 'Continuer',
    back: 'Précédent',
    finish: 'Terminer',
    progress: (step: number, total: number) => `Étape ${step} sur ${total}`,
    single: 'Choisis une réponse.',
    multiple: 'Plusieurs réponses possibles.',
  },
};
