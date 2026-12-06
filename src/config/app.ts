import type { AppConfig } from './types';

// Config de l’app, générée depuis la spec Atlas au démarrage du projet. À modifier ici ensuite.
export const appConfig: AppConfig = {
  name: 'DAYMARK',
  slug: 'lockin-30',
  scheme: 'lockin30',
  version: '1.0.0',
  bundleId: 'com.example.lockin30',
  // Pages liées depuis le paywall, exigées par les stores : à remplacer avant publication (refusé en build de production).
  termsUrl: 'https://example.com/daymark/conditions',
  privacyUrl: 'https://example.com/daymark/confidentialite',
};
