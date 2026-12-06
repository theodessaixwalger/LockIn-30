/** Les contenus de l'onboarding sont dans src/services/onboardingService.ts et src/features/onboarding/. */
export interface AppConfig {
  name: string;
  slug: string;
  scheme: string;
  version: string;
  bundleId: string;
  /** Conditions d'utilisation (CGU / EULA). */
  termsUrl: string;
  /** Politique de confidentialité. */
  privacyUrl: string;
}
