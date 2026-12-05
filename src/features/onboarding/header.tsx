import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, LinearGradient, RadialGradient, Stop } from 'react-native-svg';
import { GlassButton } from '@/components/daymark/glass';
import { useSvgId } from '@/components/daymark/motion';
import { dm, gutter, motion, space, type } from '@/theme/daymark';

/** DaymarkLogo : une orbite autour d'un point lumineux, et le mot DAYMARK. */
export function DaymarkLogo() {
  const id = useSvgId();
  return (
    <View style={styles.logo} accessible accessibilityLabel="DAYMARK">
      <Svg width={20} height={20} viewBox="0 0 20 20">
        <Defs>
          <RadialGradient id={`${id}c`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFFFFF" />
            <Stop offset="0.5" stopColor={dm.lavender} />
            <Stop offset="1" stopColor={dm.violet} stopOpacity={0.2} />
          </RadialGradient>
          <LinearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FFFFFF" />
            <Stop offset="0.5" stopColor={dm.lavender} stopOpacity={0.5} />
            <Stop offset="1" stopColor={dm.violet} />
          </LinearGradient>
        </Defs>
        <Circle cx={10} cy={10} r={3.6} fill={`url(#${id}c)`} />
        <Ellipse cx={10} cy={10} rx={8.4} ry={3.4} stroke={`url(#${id}r)`} strokeWidth={1.4} fill="none" transform="rotate(-22 10 10)" />
      </Svg>
      <Text style={styles.wordmark}>DAYMARK</Text>
    </View>
  );
}

/** OnboardingProgress : ligne fine, segment actif violet lumineux qui avance à chaque étape. */
export function OnboardingProgress({ step, total }: { step: number; total: number }) {
  const progress = useSharedValue((step + 1) / total);
  useEffect(() => {
    progress.value = withTiming((step + 1) / total, { duration: 520, easing: motion.out });
  }, [step, total, progress]);
  const fill = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));
  return (
    <View
      style={styles.track}
      role="progressbar"
      accessibilityLabel={`Étape ${step + 1} sur ${total}`}
      accessibilityValue={{ min: 1, max: total, now: step + 1 }}
    >
      <Animated.View style={[styles.fill, fill]} />
    </View>
  );
}

const pad = (n: number) => String(n).padStart(2, '0');

/** OnboardingHeader : retour (sauf au premier écran), logo, étape courante sur le total, progression. */
export function OnboardingHeader({ step, total, onBack }: { step: number; total: number; onBack?: () => void }) {
  return (
    <View style={styles.header}>
      <View style={styles.row}>
        <View style={styles.side}>
          {onBack ? (
            <Animated.View entering={FadeIn.duration(motion.small)} exiting={FadeOut.duration(motion.micro)}>
              <GlassButton icon={ChevronLeft} accessibilityLabel="Étape précédente" onPress={onBack} testID="onboarding-back" />
            </Animated.View>
          ) : null}
        </View>
        <DaymarkLogo />
        <View style={[styles.side, styles.end]}>
          <Text style={styles.count} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Text style={styles.current}>{pad(step + 1)}</Text> / {pad(total)}
          </Text>
        </View>
      </View>
      <OnboardingProgress step={step} total={total} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: gutter, paddingTop: space.xs, gap: space.sm },
  row: { height: 44, flexDirection: 'row', alignItems: 'center' },
  side: { flex: 1, alignItems: 'flex-start' },
  end: { alignItems: 'flex-end' },
  logo: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  wordmark: { ...type.heading, fontSize: 13, letterSpacing: 3.4, color: dm.text },
  count: { ...type.caption, color: dm.textMuted, fontVariant: ['tabular-nums'], letterSpacing: 0.6 },
  current: { color: dm.text },
  track: { height: 2, borderRadius: 1, backgroundColor: 'rgba(255,255,255,0.08)' },
  fill: {
    height: 2,
    borderRadius: 1,
    backgroundImage: `linear-gradient(90deg, ${dm.purple}, ${dm.lavender})`,
    boxShadow: '0 0 10px rgba(151,133,255,0.8)',
  },
});
