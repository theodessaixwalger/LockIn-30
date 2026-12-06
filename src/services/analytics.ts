/**
 * Événements produit. Le projet n'a pas d'outil analytique : `track` écrit dans la console en développement et ne fait
 * rien en production. Pour en brancher un, remplacer le corps de `track` sans toucher aux appels.
 * Jamais de donnée de paiement : la formule, l'identifiant produit, un code d'erreur RevenueCat au plus.
 */
export type AnalyticsEvent =
  | 'onboarding_completed'
  | 'paywall_viewed'
  | 'paywall_plan_selected'
  | 'purchase_started'
  | 'trial_started'
  | 'purchase_completed'
  | 'purchase_cancelled'
  | 'purchase_failed'
  | 'purchase_restored'
  | 'subscription_renewed'
  | 'subscription_cancelled'
  | 'subscription_expired'
  | 'lifetime_purchased'
  | 'trial_reminder_viewed'
  | 'trial_reminder_dismissed';

export interface AnalyticsProps {
  plan?: string;
  productId?: string;
  code?: string;
}

export function track(event: AnalyticsEvent, props?: AnalyticsProps) {
  if (__DEV__) console.log(`[analytics] ${event}`, props ?? '');
}
