import type { AppConfig } from './types';

// Config de l’app, générée depuis la spec Atlas au démarrage du projet. À modifier ici ensuite.
export const appConfig: AppConfig = {
  name: 'LockIn 30',
  slug: 'lockin-30',
  scheme: 'lockin30',
  version: '1.0.0',
  bundleId: 'com.example.lockin30',
  onboarding: {
    slides: [
      {
        title: 'Construis la discipline pour devenir qui tu veux être.',
        text: 'Petites actions. Progrès constants. Une meilleure version de toi-même.',
        illustration: 'sparkles',
      },
      {
        title: '3 priorités',
        text: "Chaque jour, choisis jusqu'à trois priorités qui comptent vraiment.",
        illustration: 'target',
      },
      {
        title: '1 session de focus',
        text: "Lance au moins une session de concentration pour passer de l'intention à l'action.",
        illustration: 'zap',
      },
      {
        title: '1 bilan',
        text: 'Le soir, prends deux minutes pour faire le point sur ta journée.',
        illustration: 'book-open',
      },
    ],
    questions: [
      {
        id: 'goal',
        title: "Qu'est-ce que tu veux améliorer ?",
        options: [
          'Gagner en discipline',
          'Gagner en productivité',
          'Arrêter de procrastiner',
          'Réussir mes études',
          'Développer mon projet perso',
        ],
        multiple: false,
      },
      {
        id: 'obstacle',
        title: "Qu'est-ce qui te freine le plus ?",
        options: [
          'Le manque de motivation',
          'Les distractions',
          'Trop de temps sur mon téléphone',
          'Du mal à finir ce que je commence',
          "Le manque d'organisation",
        ],
        multiple: false,
      },
      {
        id: 'availability',
        title: 'Combien de temps peux-tu consacrer à tes objectifs chaque jour ?',
        options: ['15 minutes', '30 minutes', '1 heure', '2 heures ou plus'],
        multiple: false,
      },
    ],
  },
};
