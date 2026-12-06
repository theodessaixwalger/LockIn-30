import { useRouter } from 'expo-router';
import Clock from 'lucide-react-native/icons/clock';
import X from 'lucide-react-native/icons/x';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { TextButton } from '@/components/daymark/controls';
import { GlassSurface } from '@/components/daymark/glass';
import { haptic } from '@/components/daymark/motion';
import { track } from '@/services/analytics';
import { DAY_MS, reminderDue, renewalTerms, trialEndLabel } from '@/services/premiumService';
import { dm, motion, radius, space, type } from '@/theme/daymark';
import { useSubscription } from './subscription';

// Pour la session : fermée, la bannière ne revient pas en changeant d'écran, mais revient au prochain lancement si
// l'essai se termine toujours dans les 24 heures.
let dismissed = false;
let viewed = false;
// setTimeout déborde au-delà.
const MAX_TIMEOUT = 2 ** 31 - 1;

/** Rappel de fin d'essai sur Today, dans les 24 dernières heures de l'essai. Aucune notification. */
export function TrialReminder() {
  const router = useRouter();
  const { state, packages } = useSubscription();
  const [hidden, setHidden] = useState(dismissed);
  const [, setTick] = useState(0);
  const end = state.status === 'trial' && state.expirationDate ? Date.parse(state.expirationDate) : null;
  const due = !hidden && reminderDue(state);

  // App ouverte au moment où la fenêtre s'ouvre : se montrer à l'heure dite. La fin de l'essai, elle, change l'état.
  useEffect(() => {
    if (end === null) return;
    const opensIn = end - DAY_MS - Date.now();
    if (opensIn <= 0 || opensIn > MAX_TIMEOUT) return;
    const timer = setTimeout(() => setTick((tick) => tick + 1), opensIn + 1000);
    return () => clearTimeout(timer);
  }, [end]);

  useEffect(() => {
    if (!due || viewed) return;
    viewed = true;
    track('trial_reminder_viewed');
  }, [due]);

  if (!due || !state.expirationDate) return null;

  const close = () => {
    haptic.tap();
    dismissed = true;
    setHidden(true);
    track('trial_reminder_dismissed');
  };

  return (
    <Animated.View entering={FadeIn.duration(motion.reveal)} exiting={FadeOut.duration(motion.small)}>
      <GlassSurface style={styles.banner} testID="trial-reminder">
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.light]} />
        <View style={styles.icon}>
          <Clock size={18} color={dm.lavender} strokeWidth={2} />
        </View>
        <View style={styles.text}>
          <Text style={type.heading} maxFontSizeMultiplier={1.3}>
            {trialEndLabel(state.expirationDate)}
          </Text>
          <Text style={type.caption}>Continue sur ta lancée avec DAYMARK Premium.</Text>
          <Text style={[type.caption, styles.terms]}>{renewalTerms(state, packages)}</Text>
          <TextButton
            testID="trial-reminder-offers"
            label="Voir les offres"
            tone="violet"
            onPress={() => router.push('/offers')}
            style={styles.offers}
          />
        </View>
        <Pressable testID="trial-reminder-close" role="button" accessibilityLabel="Fermer le rappel" hitSlop={12} onPress={close}>
          <X size={16} color={dm.textMuted} strokeWidth={2} />
        </Pressable>
      </GlassSurface>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(151,133,255,0.42)',
  },
  light: {
    borderRadius: radius.lg,
    backgroundImage: 'radial-gradient(circle at 0% 0%, rgba(151,133,255,0.16) 0%, rgba(151,133,255,0) 60%)',
  },
  icon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(151,133,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(151,133,255,0.35)',
  },
  text: { flex: 1, gap: 2 },
  terms: { color: dm.textMuted },
  offers: { alignSelf: 'flex-start', marginTop: space.xxs },
});
