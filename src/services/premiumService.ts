// Types et enums du paquet JS commun du SDK (installé avec react-native-purchases) : importer react-native-purchases
// chargerait son module natif, absent des tests sous node.
import {
  INTRO_ELIGIBILITY_STATUS,
  PURCHASES_ERROR_CODE,
  type CustomerInfo,
  type IntroEligibility,
  type PurchasesOfferings,
  type PurchasesPackage,
} from '@revenuecat/purchases-typescript-internal';
import { dateToTime, dayKey, formatTime } from '@/utils/dates';

/*
 * Monétisation DAYMARK : tout ce qui décide (accès, formules, essai, textes, erreurs) à partir de ce que renvoie
 * RevenueCat, sans appel natif. Le SDK est piloté par src/features/premium/subscription.tsx.
 */

/** Identifiants configurés dans RevenueCat et dans les stores (README › Monétisation). */
export const ENTITLEMENT_ID = 'premium';
export const OFFERING_ID = 'default';
export const PRODUCT_IDS = {
  monthly: 'daymark_premium_monthly',
  annual: 'daymark_premium_yearly',
  lifetime: 'daymark_premium_lifetime',
  /** Prix de lancement du Lifetime (100 premiers) : le package Lifetime pointe vers lui jusqu'à la bascule. */
  lifetimeLaunch: 'daymark_premium_lifetime_launch',
} as const;

export type PlanId = 'annual' | 'monthly' | 'lifetime';
export type PlanPackages = Record<PlanId, PurchasesPackage | null>;

export type SubscriptionStatus =
  | 'loading'
  /** Droits jamais vérifiés (pas de réponse ni de cache, achats non configurés) : pas d'accès, pas une expiration. */
  | 'unknown'
  /** Jamais abonné. */
  | 'none'
  | 'trial'
  | 'active'
  | 'lifetime'
  | 'expired'
  | 'billing_issue';

/** État Premium tiré de RevenueCat ; ce que RevenueCat ne dit pas reste null. */
export interface MonetizationState {
  status: SubscriptionStatus;
  /** Seule autorisation d'accès : l'entitlement `premium` actif. */
  isPremium: boolean;
  isTrial: boolean;
  isLifetime: boolean;
  productId: string | null;
  /** ISO 8601 ; null pour un Lifetime ou sans abonnement. */
  expirationDate: string | null;
  willRenew: boolean | null;
  /** Page de gestion du store, pour un abonnement en cours ou passé. */
  managementURL: string | null;
  isLoading: boolean;
  /** Pourquoi les droits n'ont pas pu être vérifiés (statut `unknown`). */
  error: string | null;
}

export const LOADING_STATE: MonetizationState = {
  status: 'loading',
  isPremium: false,
  isTrial: false,
  isLifetime: false,
  productId: null,
  expirationDate: null,
  willRenew: null,
  managementURL: null,
  isLoading: true,
  error: null,
};

export const unknownState = (error: string): MonetizationState => ({ ...LOADING_STATE, status: 'unknown', isLoading: false, error });

export const MESSAGES = {
  config: 'Les achats ne sont pas encore configurés dans cette version de DAYMARK.',
  check: 'Impossible de vérifier ton accès pour le moment.',
  offers: 'Les offres n’ont pas pu être chargées.',
  purchase: 'L’achat n’a pas abouti. Réessaie dans un instant.',
  restore: 'La restauration n’a pas abouti. Réessaie dans un instant.',
  nothingToRestore: 'Aucun achat DAYMARK à restaurer sur ce compte store.',
  notActive: 'Achat enregistré, mais ton accès n’est pas encore actif. Réessaie dans un instant ou utilise « Restaurer les achats ».',
} as const;

export function stateFrom(info: CustomerInfo): MonetizationState {
  const active = info.entitlements.active[ENTITLEMENT_ID];
  const entitlement = active ?? info.entitlements.all[ENTITLEMENT_ID];
  const base = { ...LOADING_STATE, isLoading: false, managementURL: info.managementURL };
  if (!entitlement) return { ...base, status: 'none' };
  const isPremium = !!active;
  const isLifetime = isPremium && entitlement.expirationDate === null;
  const isTrial = isPremium && entitlement.periodType === 'TRIAL';
  return {
    ...base,
    // Problème de paiement : l'accès reste ouvert tant que le store garde l'entitlement actif (délai de grâce).
    status: entitlement.billingIssueDetectedAt
      ? 'billing_issue'
      : !isPremium
        ? 'expired'
        : isLifetime
          ? 'lifetime'
          : isTrial
            ? 'trial'
            : 'active',
    isPremium,
    isTrial,
    isLifetime,
    productId: entitlement.productIdentifier,
    expirationDate: entitlement.expirationDate,
    willRenew: entitlement.willRenew,
  };
}

/** Android nomme un abonnement « produit:baseplan ». */
const baseId = (productId: string) => productId.split(':')[0];

/** Packages des trois formules dans l'offering `default` (à défaut, la courante). Un package absent reste null. */
export function planPackages(offerings: PurchasesOfferings | null): PlanPackages {
  const offering = offerings?.all[OFFERING_ID] ?? offerings?.current ?? null;
  const byProduct = (id: string) => offering?.availablePackages.find((p) => baseId(p.product.identifier) === id) ?? null;
  return {
    annual: offering?.annual ?? byProduct(PRODUCT_IDS.annual),
    monthly: offering?.monthly ?? byProduct(PRODUCT_IDS.monthly),
    lifetime: offering?.lifetime ?? byProduct(PRODUCT_IDS.lifetimeLaunch) ?? byProduct(PRODUCT_IDS.lifetime),
  };
}

export const isLaunchPrice = (pkg: PurchasesPackage | null) => !!pkg && baseId(pkg.product.identifier) === PRODUCT_IDS.lifetimeLaunch;

export interface Trial {
  count: number;
  /** DAY, MONTH ou YEAR. */
  unit: string;
}

/**
 * Essai gratuit réellement accordé par le store, sinon null. iOS : le prix d'introduction est celui configuré, pas un
 * droit ; seule l'éligibilité ELIGIBLE l'annonce (UNKNOWN : prix normal, recommandation de RevenueCat). Android :
 * Google Play ne renvoie que les offres auxquelles l'utilisateur a droit.
 */
export function freeTrial(pkg: PurchasesPackage | null, eligibility: IntroEligibility | undefined, os: string): Trial | null {
  const intro = pkg?.product.introPrice;
  if (!intro || intro.price !== 0) return null;
  if (os === 'ios' && eligibility?.status !== INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_ELIGIBLE) return null;
  // App Store Connect propose « 1 semaine » : annoncée « 7 jours ».
  return intro.periodUnit === 'WEEK'
    ? { count: intro.periodNumberOfUnits * 7, unit: 'DAY' }
    : { count: intro.periodNumberOfUnits, unit: intro.periodUnit };
}

const UNITS: Record<string, [string, string]> = { DAY: ['jour', 'jours'], MONTH: ['mois', 'mois'], YEAR: ['an', 'ans'] };
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** « 7 jours », « 1 mois ». */
export const trialLength = ({ count, unit }: Trial) => `${count} ${UNITS[unit]?.[count > 1 ? 1 : 0] ?? unit.toLowerCase()}`;
const freeLength = (trial: Trial) => `${trialLength(trial)} gratuit${trial.count > 1 ? 's' : ''}`;

const TITLES: Record<PlanId, string> = { annual: 'Annuel', monthly: 'Mensuel', lifetime: 'À vie' };
const PER = { annual: 'an', monthly: 'mois' } as const;
const BILLED = { annual: 'Facturé chaque année', monthly: 'Facturé chaque mois' } as const;
const CONTINUE = { annual: 'Continuer avec l’annuel', monthly: 'Continuer avec le mensuel' } as const;

export interface PlanOffer {
  title: string;
  /** Prix du store et sa période ; absent si le package manque. */
  price?: string;
  description: string;
  badge?: string;
  cta: string;
  /** Conditions de paiement, sous le CTA. */
  terms?: string;
}

/** Textes d'une formule, tirés des prix et de l'essai fournis par le store : jamais de prix ni de durée écrits en dur. */
export function planOffer(plan: PlanId, pkg: PurchasesPackage | null, trial: Trial | null): PlanOffer {
  const title = TITLES[plan];
  if (!pkg) return { title, description: 'Indisponible pour le moment.', cta: 'Offre indisponible' };
  const { priceString, pricePerMonthString } = pkg.product;
  if (plan === 'lifetime') {
    const launch = isLaunchPrice(pkg);
    return {
      title,
      price: priceString,
      description: launch ? 'Réservé aux 100 premiers · Paiement unique, accès permanent' : 'Paiement unique · Accès permanent',
      badge: launch ? 'PRIX DE LANCEMENT' : undefined,
      cta: 'Obtenir l’accès à vie',
      terms: `Paiement unique de ${priceString}. Sans abonnement.`,
    };
  }
  const per = PER[plan];
  const perMonth = plan === 'annual' && pricePerMonthString ? `≈ ${pricePerMonthString}/mois` : null;
  return {
    title,
    price: `${priceString}/${per}`,
    description: [perMonth, trial && capitalize(freeLength(trial))].filter(Boolean).join(' · ') || BILLED[plan],
    badge: plan === 'annual' ? 'MEILLEURE OFFRE' : undefined,
    cta: trial ? `Commencer mon essai gratuit de ${trialLength(trial)}` : CONTINUE[plan],
    terms: trial
      ? `${capitalize(freeLength(trial))}, puis ${priceString} par ${per}. Renouvellement automatique sauf résiliation avant la fin de l’essai.`
      : `${priceString} par ${per}. Renouvellement automatique sauf résiliation.`,
  };
}

const C = PURCHASES_ERROR_CODE;

/** Message lisible pour une erreur RevenueCat, jamais l'erreur brute ; null : achat annulé par l'utilisateur. */
export function purchaseErrorMessage(error: unknown, fallback: string = MESSAGES.purchase): string | null {
  switch ((error as { code?: unknown } | null)?.code) {
    case C.PURCHASE_CANCELLED_ERROR:
      return null;
    case C.NETWORK_ERROR:
    case C.OFFLINE_CONNECTION_ERROR:
      return 'Connexion impossible. Vérifie ton réseau, puis réessaie.';
    case C.PAYMENT_PENDING_ERROR:
      return 'Ton paiement est en attente de validation. Ton accès s’ouvrira dès qu’il sera confirmé.';
    case C.PURCHASE_NOT_ALLOWED_ERROR:
      return 'Les achats ne sont pas autorisés sur cet appareil ou ce compte store.';
    case C.PURCHASE_INVALID_ERROR:
      return 'Le paiement a été refusé. Vérifie ton moyen de paiement dans le store.';
    case C.PRODUCT_ALREADY_PURCHASED_ERROR:
    case C.RECEIPT_ALREADY_IN_USE_ERROR:
      return 'Cet achat est déjà associé à ton compte store. Utilise « Restaurer les achats ».';
    case C.PRODUCT_NOT_AVAILABLE_FOR_PURCHASE_ERROR:
    case C.INELIGIBLE_ERROR:
      return 'Cette offre n’est pas disponible pour le moment.';
    case C.STORE_PROBLEM_ERROR:
      return 'Le store ne répond pas pour le moment. Réessaie dans un instant.';
    case C.OPERATION_ALREADY_IN_PROGRESS_ERROR:
      return 'Une opération est déjà en cours. Patiente quelques secondes.';
    case C.CONFIGURATION_ERROR:
    case C.INVALID_CREDENTIALS_ERROR:
      return MESSAGES.config;
    default:
      return fallback;
  }
}

export const DAY_MS = 24 * 60 * 60 * 1000;

/** Rappel de fin d'essai : essai en cours qui se termine dans les 24 heures. */
export function reminderDue(state: MonetizationState, now = Date.now()): boolean {
  if (state.status !== 'trial' || !state.expirationDate) return false;
  const left = Date.parse(state.expirationDate) - now;
  return left > 0 && left <= DAY_MS;
}

/** « Ton essai se termine demain à 9 h 05. » Dans la fenêtre du rappel, la fin tombe aujourd'hui ou demain. */
export function trialEndLabel(expirationDate: string, now = new Date()): string {
  const end = new Date(expirationDate);
  return `Ton essai se termine ${dayKey(end) === dayKey(now) ? 'aujourd’hui' : 'demain'} à ${formatTime(dateToTime(end))}.`;
}

/** Ce qui se passe à la fin de l'essai, avec le prix du store quand l'offre est chargée. */
export function renewalTerms(state: MonetizationState, packages: PlanPackages): string {
  if (!state.willRenew) return 'Sans renouvellement : ton accès s’arrête à la fin de l’essai.';
  for (const plan of ['annual', 'monthly'] as const) {
    const pkg = packages[plan];
    if (pkg && state.productId && baseId(pkg.product.identifier) === baseId(state.productId)) {
      return `Ensuite ${pkg.product.priceString} par ${PER[plan]}, sauf résiliation.`;
    }
  }
  return 'L’abonnement démarre automatiquement à la fin de l’essai, sauf résiliation.';
}

export function planName(productId: string | null): string | null {
  switch (productId && baseId(productId)) {
    case PRODUCT_IDS.annual:
      return 'Annuel';
    case PRODUCT_IDS.monthly:
      return 'Mensuel';
    case PRODUCT_IDS.lifetime:
    case PRODUCT_IDS.lifetimeLaunch:
      return 'À vie';
    default:
      return null;
  }
}

const longDate = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

/** Statut affiché dans les réglages. */
export function subscriptionSummary(state: MonetizationState): { title: string; detail: string } {
  const plan = planName(state.productId);
  const end = state.expirationDate ? longDate.format(new Date(state.expirationDate)) : null;
  switch (state.status) {
    case 'lifetime':
      return { title: 'DAYMARK Premium · Accès à vie', detail: 'Achat unique, sans abonnement ni renouvellement.' };
    case 'trial':
      return {
        title: `Essai gratuit${plan ? ` · ${plan}` : ''}`,
        detail: !end
          ? 'Essai en cours.'
          : state.willRenew
            ? `Se termine le ${end}, puis l’abonnement démarre.`
            : `Se termine le ${end}, sans renouvellement.`,
      };
    case 'active':
      return {
        title: `DAYMARK Premium${plan ? ` · ${plan}` : ''}`,
        detail: !end ? 'Abonnement actif.' : state.willRenew ? `Renouvellement le ${end}.` : `Résilié : accès jusqu’au ${end}.`,
      };
    case 'billing_issue':
      return { title: 'Problème de paiement', detail: 'Mets à jour ton moyen de paiement dans le store pour garder ton accès.' };
    default:
      return { title: 'Aucun abonnement actif', detail: 'Choisis une formule pour continuer.' };
  }
}

export type LifecycleEvent = 'subscription_renewed' | 'subscription_cancelled' | 'subscription_expired';

/**
 * Changements d'abonnement entre deux états vérifiés de la même session.
 * shortcut: ne voit que ce qui change app ouverte ; quand un outil analytique sera branché, lui préférer les webhooks
 * RevenueCat, complets et sans doublon.
 */
export function lifecycleEvents(prev: MonetizationState, next: MonetizationState): LifecycleEvent[] {
  const known = (s: MonetizationState) => s.status !== 'loading' && s.status !== 'unknown';
  if (!known(prev) || !known(next) || !prev.isPremium || prev.isLifetime) return [];
  if (!next.isPremium) return ['subscription_expired'];
  // Autre produit : un achat, suivi par le parcours d'achat.
  if (next.productId !== prev.productId || next.isLifetime) return [];
  const events: LifecycleEvent[] = [];
  if (prev.willRenew && next.willRenew === false) events.push('subscription_cancelled');
  if (prev.expirationDate && next.expirationDate && Date.parse(next.expirationDate) > Date.parse(prev.expirationDate)) {
    events.push('subscription_renewed');
  }
  return events;
}
