import assert from 'node:assert/strict';
import test from 'node:test';
import {
  INTRO_ELIGIBILITY_STATUS,
  PURCHASES_ERROR_CODE,
  type CustomerInfo,
  type IntroEligibility,
  type PurchasesEntitlementInfo,
  type PurchasesOfferings,
  type PurchasesPackage,
  type PurchasesStoreProduct,
} from '@revenuecat/purchases-typescript-internal';
import {
  lifecycleEvents,
  LOADING_STATE,
  MESSAGES,
  planOffer,
  planPackages,
  purchaseErrorMessage,
  reminderDue,
  renewalTerms,
  stateFrom,
  subscriptionSummary,
  trialEndLabel,
  unknownState,
  freeTrial,
  type MonetizationState,
} from './premiumService';

/** CustomerInfo réduit à ce que lit le service ; sans entitlement : jamais abonné. */
function customer(entitlement?: Partial<PurchasesEntitlementInfo>): CustomerInfo {
  const premium = entitlement && {
    identifier: 'premium',
    isActive: true,
    willRenew: true,
    periodType: 'NORMAL',
    expirationDate: '2027-01-10T09:00:00Z',
    productIdentifier: 'daymark_premium_yearly',
    billingIssueDetectedAt: null,
    ...entitlement,
  };
  return {
    entitlements: { all: premium ? { premium } : {}, active: premium?.isActive ? { premium } : {} },
    managementURL: premium ? 'https://apps.apple.com/account/subscriptions' : null,
  } as unknown as CustomerInfo;
}

function pkg(identifier: string, product: Partial<PurchasesStoreProduct> = {}): PurchasesPackage {
  return {
    identifier: '$rc_custom',
    product: { identifier, priceString: '34,99 €', pricePerMonthString: '2,92 €', introPrice: null, ...product },
  } as unknown as PurchasesPackage;
}

const WEEK_TRIAL = { price: 0, priceString: '0,00 €', cycles: 1, period: 'P1W', periodUnit: 'WEEK', periodNumberOfUnits: 1 };
const annual = pkg('daymark_premium_yearly', { introPrice: WEEK_TRIAL });
const monthly = pkg('daymark_premium_monthly:monthly', { priceString: '5,99 €', pricePerMonthString: '5,99 €', introPrice: WEEK_TRIAL });
const lifetime = pkg('daymark_premium_lifetime', { priceString: '79,99 €' });
const launch = pkg('daymark_premium_lifetime_launch', { priceString: '59,99 €' });
const eligible = (status: INTRO_ELIGIBILITY_STATUS) => ({ status, description: '' }) as IntroEligibility;

function offerings(packages: PurchasesPackage[], accessors: Partial<Record<'annual' | 'monthly' | 'lifetime', PurchasesPackage>> = {}) {
  const offering = { identifier: 'default', availablePackages: packages, annual: null, monthly: null, lifetime: null, ...accessors };
  return { all: { default: offering }, current: offering } as unknown as PurchasesOfferings;
}

test('statut : jamais abonné, essai, actif, résilié encore actif, Lifetime, expiré, problème de paiement', () => {
  const none = stateFrom(customer());
  assert.equal(none.status, 'none');
  assert.equal(none.isPremium, false);
  assert.equal(none.productId, null);
  assert.equal(none.willRenew, null);

  const trial = stateFrom(customer({ periodType: 'TRIAL' }));
  assert.deepEqual([trial.status, trial.isPremium, trial.isTrial, trial.willRenew], ['trial', true, true, true]);
  // Essai annulé : l'accès reste ouvert jusqu'à la fin de l'essai.
  const cancelledTrial = stateFrom(customer({ periodType: 'TRIAL', willRenew: false }));
  assert.deepEqual([cancelledTrial.status, cancelledTrial.isPremium, cancelledTrial.willRenew], ['trial', true, false]);

  assert.equal(stateFrom(customer({})).status, 'active');
  // Abonnement résilié : l'accès reste ouvert jusqu'à l'expiration.
  const cancelled = stateFrom(customer({ willRenew: false }));
  assert.deepEqual([cancelled.status, cancelled.isPremium, cancelled.expirationDate], ['active', true, '2027-01-10T09:00:00Z']);

  for (const productIdentifier of ['daymark_premium_lifetime', 'daymark_premium_lifetime_launch']) {
    const owned = stateFrom(customer({ productIdentifier, expirationDate: null, willRenew: false }));
    assert.deepEqual([owned.status, owned.isPremium, owned.isLifetime], ['lifetime', true, true]);
  }

  const expired = stateFrom(customer({ isActive: false }));
  assert.deepEqual([expired.status, expired.isPremium, expired.managementURL !== null], ['expired', false, true]);

  // Délai de grâce : accès gardé tant que l'entitlement est actif.
  const grace = stateFrom(customer({ billingIssueDetectedAt: '2027-01-10T10:00:00Z' }));
  assert.deepEqual([grace.status, grace.isPremium], ['billing_issue', true]);
  assert.equal(stateFrom(customer({ billingIssueDetectedAt: '2027-01-10T10:00:00Z', isActive: false })).isPremium, false);
});

test('droits non vérifiés : inconnus, sans accès, jamais présentés comme expirés', () => {
  const unknown = unknownState(MESSAGES.check);
  assert.deepEqual([unknown.status, unknown.isPremium, unknown.isLoading, unknown.error], ['unknown', false, false, MESSAGES.check]);
});

test('formules : accès par type de package, repli sur l’identifiant produit, package absent jamais supposé', () => {
  assert.deepEqual(planPackages(offerings([annual, monthly, launch], { annual, monthly, lifetime: launch })), {
    annual,
    monthly,
    lifetime: launch,
  });
  // Packages personnalisés : identifiants produit, Android compris (« produit:baseplan ») ; le lancement d'abord.
  assert.deepEqual(planPackages(offerings([lifetime, monthly, launch, annual])), { annual, monthly, lifetime: launch });
  assert.deepEqual(planPackages(offerings([annual])), { annual, monthly: null, lifetime: null });
  assert.deepEqual(planPackages(null), { annual: null, monthly: null, lifetime: null });
});

test('essai gratuit : annoncé seulement quand le store l’accorde', () => {
  const ELIGIBLE = eligible(INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_ELIGIBLE);
  assert.deepEqual(freeTrial(annual, ELIGIBLE, 'ios'), { count: 7, unit: 'DAY' });
  assert.equal(freeTrial(annual, eligible(INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_INELIGIBLE), 'ios'), null);
  assert.equal(freeTrial(annual, eligible(INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_UNKNOWN), 'ios'), null);
  assert.equal(freeTrial(annual, undefined, 'ios'), null);
  // Android : Google Play ne renvoie l'offre qu'à qui y a droit.
  assert.deepEqual(freeTrial(monthly, undefined, 'android'), { count: 7, unit: 'DAY' });
  assert.equal(freeTrial(lifetime, undefined, 'android'), null);
  assert.equal(freeTrial(pkg('x', { introPrice: { ...WEEK_TRIAL, price: 1.99 } }), ELIGIBLE, 'ios'), null);
  assert.equal(freeTrial(null, ELIGIBLE, 'ios'), null);
});

test('textes : prix et durée d’essai du store, CTA selon l’éligibilité, Lifetime de lancement', () => {
  const trial = { count: 7, unit: 'DAY' };
  assert.deepEqual(planOffer('annual', annual, trial), {
    title: 'Annuel',
    price: '34,99 €/an',
    description: '≈ 2,92 €/mois · 7 jours gratuits',
    badge: 'MEILLEURE OFFRE',
    cta: 'Commencer mon essai gratuit de 7 jours',
    terms: '7 jours gratuits, puis 34,99 € par an. Renouvellement automatique sauf résiliation avant la fin de l’essai.',
  });
  const notEligible = planOffer('monthly', monthly, null);
  assert.deepEqual([notEligible.cta, notEligible.terms, notEligible.description], [
    'Continuer avec le mensuel',
    '5,99 € par mois. Renouvellement automatique sauf résiliation.',
    'Facturé chaque mois',
  ]);
  assert.equal(planOffer('annual', pkg('daymark_premium_yearly', { pricePerMonthString: null }), null).description, 'Facturé chaque année');
  assert.equal(planOffer('monthly', monthly, { count: 1, unit: 'MONTH' }).terms?.startsWith('1 mois gratuit, puis'), true);

  const launchOffer = planOffer('lifetime', launch, null);
  assert.deepEqual([launchOffer.price, launchOffer.badge, launchOffer.cta, launchOffer.terms], [
    '59,99 €',
    'PRIX DE LANCEMENT',
    'Obtenir l’accès à vie',
    'Paiement unique de 59,99 €. Sans abonnement.',
  ]);
  assert.match(launchOffer.description, /100 premiers/);
  const regular = planOffer('lifetime', lifetime, null);
  assert.deepEqual([regular.badge, regular.description], [undefined, 'Paiement unique · Accès permanent']);

  assert.deepEqual(planOffer('annual', null, null), { title: 'Annuel', description: 'Indisponible pour le moment.', cta: 'Offre indisponible' });
});

test('erreurs : annulation silencieuse, messages clairs, jamais d’erreur brute', () => {
  const error = (code: PURCHASES_ERROR_CODE) => ({ code, message: 'SKErrorDomain 2', underlyingErrorMessage: 'raw' });
  assert.equal(purchaseErrorMessage(error(PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR)), null);
  assert.match(purchaseErrorMessage(error(PURCHASES_ERROR_CODE.NETWORK_ERROR)) ?? '', /réseau/);
  assert.match(purchaseErrorMessage(error(PURCHASES_ERROR_CODE.OFFLINE_CONNECTION_ERROR)) ?? '', /réseau/);
  assert.match(purchaseErrorMessage(error(PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR)) ?? '', /attente/);
  assert.match(purchaseErrorMessage(error(PURCHASES_ERROR_CODE.PRODUCT_ALREADY_PURCHASED_ERROR)) ?? '', /Restaurer/);
  assert.match(purchaseErrorMessage(error(PURCHASES_ERROR_CODE.PURCHASE_INVALID_ERROR)) ?? '', /refusé/);
  assert.equal(purchaseErrorMessage(error(PURCHASES_ERROR_CODE.INVALID_CREDENTIALS_ERROR)), MESSAGES.config);
  assert.equal(purchaseErrorMessage(error(PURCHASES_ERROR_CODE.UNKNOWN_BACKEND_ERROR)), MESSAGES.purchase);
  assert.equal(purchaseErrorMessage(new Error('boom'), MESSAGES.restore), MESSAGES.restore);
  assert.equal(purchaseErrorMessage(null), MESSAGES.purchase);
});

const trialState = (hoursLeft: number, now: number, extra: Partial<MonetizationState> = {}): MonetizationState => ({
  ...stateFrom(customer({ periodType: 'TRIAL', expirationDate: new Date(now + hoursLeft * 3_600_000).toISOString() })),
  ...extra,
});

test('rappel de fin d’essai : dans les 24 dernières heures d’un essai, jamais après', () => {
  const now = new Date(2026, 11, 6, 10, 0).getTime();
  assert.equal(reminderDue(trialState(25, now), now), false);
  assert.equal(reminderDue(trialState(23, now), now), true);
  assert.equal(reminderDue(trialState(-1, now), now), false);
  assert.equal(reminderDue(trialState(5, now, { status: 'active' }), now), false);
  assert.equal(reminderDue(LOADING_STATE, now), false);

  const today = new Date(2026, 11, 6, 10, 0);
  assert.equal(trialEndLabel(new Date(2026, 11, 7, 9, 5).toISOString(), today), 'Ton essai se termine demain à 9 h 05.');
  assert.equal(trialEndLabel(new Date(2026, 11, 6, 18, 30).toISOString(), today), 'Ton essai se termine aujourd’hui à 18 h 30.');

  const packages = { annual, monthly, lifetime: launch };
  assert.equal(renewalTerms(trialState(5, now), packages), 'Ensuite 34,99 € par an, sauf résiliation.');
  assert.equal(renewalTerms({ ...trialState(5, now), productId: 'daymark_premium_monthly' }, packages), 'Ensuite 5,99 € par mois, sauf résiliation.');
  assert.match(renewalTerms(trialState(5, now, { willRenew: false }), packages), /Sans renouvellement/);
  assert.match(renewalTerms(trialState(5, now), { annual: null, monthly: null, lifetime: null }), /automatiquement/);
});

test('réglages : formule, date de renouvellement ou de fin, Lifetime sans renouvellement', () => {
  assert.deepEqual(subscriptionSummary(stateFrom(customer({}))), { title: 'DAYMARK Premium · Annuel', detail: 'Renouvellement le 10 janvier 2027.' });
  assert.equal(subscriptionSummary(stateFrom(customer({ willRenew: false }))).detail, 'Résilié : accès jusqu’au 10 janvier 2027.');
  assert.equal(subscriptionSummary(stateFrom(customer({ periodType: 'TRIAL', productIdentifier: 'daymark_premium_monthly' }))).title, 'Essai gratuit · Mensuel');
  assert.equal(
    subscriptionSummary(stateFrom(customer({ productIdentifier: 'daymark_premium_lifetime_launch', expirationDate: null }))).title,
    'DAYMARK Premium · Accès à vie',
  );
});

test('cycle de vie : expiration, résiliation, renouvellement, une seule fois par changement', () => {
  const trial = stateFrom(customer({ periodType: 'TRIAL', expirationDate: '2027-01-10T09:00:00Z' }));
  const converted = stateFrom(customer({ expirationDate: '2028-01-10T09:00:00Z' }));
  assert.deepEqual(lifecycleEvents(trial, stateFrom(customer({ isActive: false }))), ['subscription_expired']);
  assert.deepEqual(lifecycleEvents(trial, { ...trial, willRenew: false }), ['subscription_cancelled']);
  assert.deepEqual(lifecycleEvents(trial, converted), ['subscription_renewed']);
  assert.deepEqual(lifecycleEvents(converted, converted), []);
  // Changement de produit (achat), chargement, droits inconnus, Lifetime : rien.
  assert.deepEqual(lifecycleEvents(trial, { ...converted, productId: 'daymark_premium_monthly' }), []);
  assert.deepEqual(lifecycleEvents(LOADING_STATE, converted), []);
  assert.deepEqual(lifecycleEvents(trial, unknownState(MESSAGES.check)), []);
  const owned = stateFrom(customer({ productIdentifier: 'daymark_premium_lifetime', expirationDate: null }));
  assert.deepEqual(lifecycleEvents(owned, stateFrom(customer({ isActive: false }))), []);
});
