/**
 * Seul endroit qui répond à « l'utilisateur a-t-il droit à X ? ».
 *
 * Version gratuite, sans paiement : tout le MVP est ouvert et rien n'affiche d'abonnement.
 * Pour LockIn 30 PRO plus tard : brancher RevenueCat ici (entitlement « pro » de customerInfo)
 * et renvoyer PRO quand il est actif. Les écrans n'ont pas à changer. Voir README.md.
 */
export interface Access {
  plan: 'free' | 'pro';
  /** Nombre de jours d'historique affichés dans Progrès. */
  historyDays: number;
}

const FREE: Access = { plan: 'free', historyDays: 7 };

export function useAccess(): Access {
  return FREE;
}
