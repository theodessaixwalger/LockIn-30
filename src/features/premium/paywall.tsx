import type { LucideIcon } from 'lucide-react-native';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import CalendarRange from 'lucide-react-native/icons/calendar-range';
import InfinityIcon from 'lucide-react-native/icons/infinity';
import RefreshCw from 'lucide-react-native/icons/refresh-cw';
import X from 'lucide-react-native/icons/x';
import { useEffect, useState } from 'react';
import { Linking, Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { TextButton } from '@/components/daymark/controls';
import { DaymarkCTA } from '@/components/daymark/cta';
import { GlassButton, GlassSelectionCard } from '@/components/daymark/glass';
import { TransformationOrb } from '@/components/daymark/illustrations/orbs';
import { haptic, Reveal } from '@/components/daymark/motion';
import { DaymarkScreen } from '@/components/daymark/screen';
import { appConfig } from '@/config/app';
import { DaymarkLogo } from '@/features/onboarding/header';
import { track } from '@/services/analytics';
import { freeTrial, planOffer, type PlanId } from '@/services/premiumService';
import { dm, gutter, motion, space, type } from '@/theme/daymark';
import { useSubscription, type PurchaseResult } from './subscription';

const ICONS: Record<PlanId, LucideIcon> = { annual: CalendarRange, monthly: CalendarDays, lifetime: InfinityIcon };
// Le Lifetime, à part des abonnements : reflet irisé discret, lavande vers bleu.
const LIFETIME_TINT =
  'linear-gradient(135deg, rgba(185,171,255,0.13) 0%, rgba(255,255,255,0.02) 50%, rgba(119,124,255,0.13) 100%)';

/**
 * Paywall DAYMARK : seul écran ouvert sans droit Premium actif, ou offres consultées par un abonné (`onClose`). Prix,
 * essai et conditions viennent du store par RevenueCat ; un achat ou une restauration réussis ouvrent l'app par la
 * garde de app/_layout.tsx.
 */
export function Paywall({ onClose }: { onClose?: () => void }) {
  const { state, packages, eligibility, offersError, refresh, loadOffers, purchase, restore, manage } = useSubscription();
  const { width } = useWindowDimensions();
  const [plan, setPlan] = useState<PlanId>('annual');
  const [busy, setBusy] = useState<'purchase' | 'restore' | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    track('paywall_viewed');
    // Éligibilité relue à l'ouverture : elle change après un premier essai.
    void loadOffers();
  }, [loadOffers]);

  const offer = (id: PlanId) => {
    const pkg = packages[id];
    const trial = id === 'lifetime' || !pkg ? null : freeTrial(pkg, eligibility[pkg.product.identifier], Platform.OS);
    return planOffer(id, pkg, trial);
  };
  const selected = offer(plan);
  const pkg = packages[plan];
  const notice = state.status === 'unknown' ? state.error : offersError;
  // Abonnement passé ou en défaut de paiement : le régler dans le store rouvre l'accès sans nouvel achat.
  const canManage = !state.isPremium && !!state.managementURL;

  const select = (id: PlanId) => {
    if (id === plan) return;
    setPlan(id);
    setError(null);
    track('paywall_plan_selected', { plan: id });
  };

  const run = async (kind: 'purchase' | 'restore', action: () => Promise<PurchaseResult>) => {
    if (busy) return;
    setBusy(kind);
    setError(null);
    const result = await action();
    setBusy(null);
    if (result.ok) {
      haptic.success();
      onClose?.();
    } else if (result.error) {
      haptic.warn();
      setError(result.error);
    }
  };

  const open = (url: string) => void Linking.openURL(url).catch(() => setError('Impossible d’ouvrir cette page pour le moment.'));

  const card = (id: PlanId) => {
    const { title, price, description, badge } = offer(id);
    return (
      <GlassSelectionCard
        key={id}
        testID={`plan-${id}`}
        title={title}
        meta={price}
        description={description}
        badge={badge}
        icon={ICONS[id]}
        tint={id === 'lifetime' ? LIFETIME_TINT : undefined}
        selected={plan === id}
        onPress={() => select(id)}
      />
    );
  };

  const orb = Math.min(width * 0.52, 210);

  return (
    <DaymarkScreen
      variant="completion"
      testID="paywall"
      header={<Header onClose={onClose} />}
      error={error}
      footer={
        <>
          <DaymarkCTA
            testID="paywall-cta"
            label={selected.cta}
            disabled={!pkg}
            state={busy === 'purchase' ? 'loading' : 'idle'}
            onPress={() => {
              if (pkg) void run('purchase', () => purchase(plan, pkg));
            }}
          />
          {selected.terms ? <Text style={styles.terms}>{selected.terms}</Text> : null}
          <View style={styles.links}>
            <TextButton
              testID="paywall-restore"
              label={busy === 'restore' ? 'Restauration…' : 'Restaurer les achats'}
              onPress={() => void run('restore', restore)}
            />
            <TextButton label="Conditions d’utilisation" onPress={() => open(appConfig.termsUrl)} />
            <TextButton label="Confidentialité" onPress={() => open(appConfig.privacyUrl)} />
          </View>
        </>
      }
    >
      <View style={[styles.orb, { height: orb }]}>
        <TransformationOrb size={orb} aligned delay={motion.reveal} />
      </View>

      <Reveal style={styles.intro}>
        <Text style={[type.displayMedium, styles.center]} role="heading" maxFontSizeMultiplier={1.25}>
          Become who you want to be.
        </Text>
        <Text style={[type.body, styles.center]}>Libère tout ton potentiel avec DAYMARK Premium.</Text>
      </Reveal>

      {notice ? (
        <View style={styles.notice} role="alert">
          <Text style={[type.caption, styles.center]}>{notice}</Text>
          <TextButton
            testID="paywall-retry"
            label="Réessayer"
            icon={RefreshCw}
            tone="violet"
            onPress={() => {
              void refresh();
              void loadOffers();
            }}
          />
        </View>
      ) : null}

      <Reveal index={1} style={styles.plans}>
        {card('annual')}
        {card('monthly')}
        <Text style={styles.or}>OU UNE FOIS POUR TOUTES</Text>
        {card('lifetime')}
      </Reveal>

      {canManage ? (
        <TextButton
          testID="paywall-manage"
          label="Gérer mon abonnement"
          tone="violet"
          onPress={() => void manage().catch(() => setError('Impossible d’ouvrir la gestion de ton abonnement. Passe par ton store.'))}
        />
      ) : null}
    </DaymarkScreen>
  );
}

/** Identité DAYMARK au centre ; Fermer quand les offres sont consultées par un abonné. */
function Header({ onClose }: { onClose?: () => void }) {
  return (
    <View style={styles.header}>
      <View style={styles.side} />
      <DaymarkLogo />
      <View style={[styles.side, styles.right]}>
        {onClose ? <GlassButton icon={X} accessibilityLabel="Fermer" onPress={onClose} testID="paywall-close" /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: gutter - space.xs, minHeight: 56 },
  side: { width: 48 },
  right: { alignItems: 'flex-end' },
  orb: { alignItems: 'center', justifyContent: 'center', marginTop: -space.md },
  intro: { gap: space.xs },
  center: { textAlign: 'center' },
  notice: { alignItems: 'center', gap: space.xxs },
  plans: { gap: space.md },
  or: { ...type.eyebrow, fontSize: 10, color: dm.textMuted, textAlign: 'center', marginTop: space.xs },
  terms: { ...type.caption, fontSize: 12, lineHeight: 17, color: dm.textMuted, textAlign: 'center' },
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: space.md },
});
