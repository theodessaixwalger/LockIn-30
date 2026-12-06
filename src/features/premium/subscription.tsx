import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState, Linking, Platform } from 'react-native';
import Purchases, {
  LOG_LEVEL,
  type CustomerInfo,
  type IntroEligibility,
  type PurchasesOfferings,
  type PurchasesPackage,
} from 'react-native-purchases';
import { track } from '@/services/analytics';
import {
  DAY_MS,
  LOADING_STATE,
  MESSAGES,
  lifecycleEvents,
  planPackages,
  purchaseErrorMessage,
  stateFrom,
  unknownState,
  type MonetizationState,
  type PlanId,
  type PlanPackages,
} from '@/services/premiumService';

/** Achat ou restauration ; `error` null : annulé par l'utilisateur, rien à afficher. */
export type PurchaseResult = { ok: true } | { ok: false; error: string | null };

interface Subscription {
  state: MonetizationState;
  packages: PlanPackages;
  /** iOS : éligibilité aux essais par identifiant produit (vide ailleurs). */
  eligibility: Record<string, IntroEligibility>;
  offersError: string | null;
  refresh(): Promise<void>;
  loadOffers(): Promise<void>;
  purchase(plan: PlanId, pkg: PurchasesPackage): Promise<PurchaseResult>;
  restore(): Promise<PurchaseResult>;
  /** Gestion native : feuille de l'App Store, page Google Play. */
  manage(): Promise<void>;
}

const SubscriptionContext = createContext<Subscription | null>(null);

// Clés publiques du SDK (jamais la clé secrète sk_), écrites en entier pour qu'Expo les inscrive dans le bundle.
const API_KEY = Platform.select({
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY,
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY,
});

/**
 * Développement seulement : ouvre l'app sans droit Premium, pour tester les écrans sans passer par un achat.
 * Toujours faux dans un build release (__DEV__ faux), quelle que soit la variable.
 */
export const DEV_UNLOCK = __DEV__ && process.env.EXPO_PUBLIC_DEV_UNLOCK_PREMIUM === '1';

let configured = false;

/** Configure le SDK une seule fois ; un message si les achats sont indisponibles (clé absente ou refusée). */
function configure(): string | null {
  if (configured) return null;
  if (!API_KEY) return MESSAGES.config;
  try {
    if (__DEV__) void Purchases.setLogLevel(LOG_LEVEL.DEBUG);
    Purchases.configure({ apiKey: API_KEY });
    configured = true;
    return null;
  } catch (error) {
    log('configuration', error);
    return MESSAGES.config;
  }
}

/** Journal de développement : code et message RevenueCat, aucune donnée de paiement. */
function log(what: string, error: unknown) {
  if (!__DEV__) return;
  const { code, message } = (error ?? {}) as { code?: string; message?: string };
  console.warn(`[premium] ${what} : ${code ?? '?'} ${message ?? ''}`);
}

const codeOf = (error: unknown) => (error as { code?: string } | null)?.code;

/**
 * Droits Premium de l'app, d'après RevenueCat seulement (aucun droit local). Relus au lancement, au retour au premier
 * plan, après un achat ou une restauration, à l'heure d'expiration, et à chaque changement signalé par le SDK (achat
 * terminé après un relancement, renouvellement, remboursement).
 */
export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(LOADING_STATE);
  const [offerings, setOfferings] = useState<PurchasesOfferings | null>(null);
  const [eligibility, setEligibility] = useState<Record<string, IntroEligibility>>({});
  const [offersError, setOffersError] = useState<string | null>(null);
  const current = useRef(LOADING_STATE);
  const pending = useRef<Promise<void> | null>(null);

  const commit = useCallback((next: MonetizationState) => {
    lifecycleEvents(current.current, next).forEach((event) => track(event, { productId: next.productId ?? undefined }));
    // Même état : pas de nouveau rendu de toute l'app.
    if (JSON.stringify(next) !== JSON.stringify(current.current)) setState(next);
    current.current = next;
    return next;
  }, []);

  const apply = useCallback((info: CustomerInfo) => commit(stateFrom(info)), [commit]);

  const refresh = useCallback(() => {
    // Sans configuration (clé absente), le message de configuration reste affiché.
    if (!configured) return Promise.resolve();
    // Un appel à la fois : lancement, premier plan et expiration peuvent se croiser.
    pending.current ??= Promise.resolve()
      .then(() => Purchases.getCustomerInfo())
      .then(
        (info) => {
          apply(info);
        },
        (error: unknown) => {
          log('droits', error);
          // Hors ligne, le SDK répond avec son cache : une erreur ici veut dire qu'aucun état n'a jamais été vérifié.
          // Un état déjà connu est gardé ; jamais d'expiration déduite d'une erreur.
          const known = current.current.status !== 'loading' && current.current.status !== 'unknown';
          if (!known) commit(unknownState(purchaseErrorMessage(error, MESSAGES.check) ?? MESSAGES.check));
        },
      )
      .finally(() => {
        pending.current = null;
      });
    return pending.current;
  }, [apply, commit]);

  const loadOffers = useCallback(async () => {
    if (!configured) return;
    try {
      const next = await Purchases.getOfferings();
      setOfferings(next);
      setOffersError(null);
      if (Platform.OS !== 'ios') return;
      const { annual, monthly } = planPackages(next);
      const ids = [annual, monthly].flatMap((pkg) => (pkg ? [pkg.product.identifier] : []));
      // Échec : aucun essai annoncé, plutôt qu'une promesse incertaine.
      setEligibility(await Purchases.checkTrialOrIntroductoryPriceEligibility(ids).catch(() => ({})));
    } catch (error) {
      log('offres', error);
      setOffersError(purchaseErrorMessage(error, MESSAGES.offers) ?? MESSAGES.offers);
    }
  }, []);

  useEffect(() => {
    const unavailable = configure();
    if (unavailable) {
      commit(unknownState(unavailable));
      return;
    }
    void refresh();
    void loadOffers();
    const listener = (info: CustomerInfo) => {
      apply(info);
    };
    Purchases.addCustomerInfoUpdateListener(listener);
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') void refresh();
    });
    return () => {
      Purchases.removeCustomerInfoUpdateListener(listener);
      subscription.remove();
    };
  }, [apply, commit, refresh, loadOffers]);

  // Période qui se termine app ouverte : relire RevenueCat sans cache à l'heure dite. Plus loin que 24 h, le retour
  // au premier plan suffit (et setTimeout déborde au-delà de ~24,8 jours).
  const { isPremium, expirationDate } = state;
  useEffect(() => {
    if (!isPremium || !expirationDate) return;
    const left = Date.parse(expirationDate) - Date.now();
    if (left > DAY_MS) return;
    const timer = setTimeout(
      () => void Purchases.invalidateCustomerInfoCache().catch(() => undefined).then(refresh),
      Math.max(left, 0) + 1000,
    );
    return () => clearTimeout(timer);
  }, [isPremium, expirationDate, refresh]);

  const purchase = useCallback(
    async (plan: PlanId, pkg: PurchasesPackage): Promise<PurchaseResult> => {
      const productId = pkg.product.identifier;
      track('purchase_started', { plan, productId });
      try {
        const { customerInfo } = await Purchases.purchasePackage(pkg);
        const next = apply(customerInfo);
        track('purchase_completed', { plan, productId });
        if (next.isTrial) track('trial_started', { plan, productId });
        if (plan === 'lifetime') track('lifetime_purchased', { productId });
        // Payé sans droit : produit non rattaché à l'entitlement dans RevenueCat, ou validation encore en cours.
        return next.isPremium ? { ok: true } : { ok: false, error: MESSAGES.notActive };
      } catch (error) {
        const message = purchaseErrorMessage(error);
        track(message ? 'purchase_failed' : 'purchase_cancelled', { plan, productId, code: codeOf(error) });
        if (message) log('achat', error);
        return { ok: false, error: message };
      }
    },
    [apply],
  );

  const restore = useCallback(async (): Promise<PurchaseResult> => {
    try {
      const next = apply(await Purchases.restorePurchases());
      if (!next.isPremium) return { ok: false, error: MESSAGES.nothingToRestore };
      track('purchase_restored', { productId: next.productId ?? undefined });
      return { ok: true };
    } catch (error) {
      log('restauration', error);
      return { ok: false, error: purchaseErrorMessage(error, MESSAGES.restore) ?? MESSAGES.restore };
    }
  }, [apply]);

  const manage = useCallback(async () => {
    if (Platform.OS === 'ios') return Purchases.showManageSubscriptions();
    const url = current.current.managementURL;
    if (url) await Linking.openURL(url);
  }, []);

  const packages = useMemo(() => planPackages(offerings), [offerings]);
  const value = useMemo(
    () => ({ state, packages, eligibility, offersError, refresh, loadOffers, purchase, restore, manage }),
    [state, packages, eligibility, offersError, refresh, loadOffers, purchase, restore, manage],
  );
  return <SubscriptionContext.Provider value={value}>{children}</SubscriptionContext.Provider>;
}

export function useSubscription(): Subscription {
  const value = useContext(SubscriptionContext);
  if (!value) throw new Error('useSubscription : SubscriptionProvider absent (app/_layout.tsx).');
  return value;
}
