import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { DaymarkCTA } from '@/components/daymark/cta';
import { GlassSurface } from '@/components/daymark/glass';
import { Reveal } from '@/components/daymark/motion';
import { DURATIONS } from '@/services/onboardingService';
import { dm, gutter, motion, radius, space, type } from '@/theme/daymark';
import { CommitmentPicker } from './commitment-picker';
import { StepLayout } from './layout';
import type { StepProps } from './use-onboarding';

/** 04 — Temps quotidien : le grand chiffre suit le sélecteur, en fondu enchaîné. */
export function CommitmentStep({ answers, update, next, error }: StepProps) {
  const option = DURATIONS.find((d) => d.value === answers.minutes);
  const key = option?.value ?? 'none';

  return (
    <StepLayout
      testID="onboarding-commitment"
      eyebrow="MAKE TIME FOR YOURSELF"
      title="Combien de temps peux-tu consacrer chaque jour à tes objectifs ?"
      description="Commence à ton rythme. La régularité compte plus que l’intensité."
      error={error}
      footer={<DaymarkCTA label="Continuer" disabled={!option} onPress={next} testID="onboarding-next" />}
    >
      <Reveal index={3} style={styles.display}>
        <Text style={[type.eyebrow, styles.label]}>MON TEMPS QUOTIDIEN</Text>
        <View style={styles.valueBox} accessible accessibilityLiveRegion="polite" accessibilityLabel={option ? option.summary : 'Aucune durée choisie'}>
          <Animated.View key={key} entering={FadeIn.duration(motion.small)} exiting={FadeOut.duration(motion.micro)} style={styles.value}>
            <Text style={[type.numeral, !option && styles.placeholder]} maxFontSizeMultiplier={1.1}>
              {option?.amount ?? '—'}
            </Text>
            <Text style={styles.unit} maxFontSizeMultiplier={1.2}>
              {option?.unit ?? 'MIN'}
            </Text>
          </Animated.View>
        </View>
        <View style={styles.hintBox}>
          <Animated.Text key={key} entering={FadeIn.duration(motion.small)} exiting={FadeOut.duration(motion.micro)} style={styles.hint}>
            {option?.description ?? 'Fais glisser ou touche une durée.'}
          </Animated.Text>
        </View>
      </Reveal>

      <Reveal index={4} style={styles.picker}>
        <CommitmentPicker value={answers.minutes} onChange={(minutes) => update({ minutes })} />
      </Reveal>

      <Reveal index={5}>
        <GlassSurface style={styles.info}>
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.reflection]} />
          <RhythmGlyph />
          <View style={styles.infoText}>
            <Text style={type.heading}>Ton rythme, tes règles.</Text>
            <Text style={type.caption}>Tu pourras toujours adapter ton engagement selon tes journées et tes objectifs.</Text>
          </View>
        </GlassSurface>
      </Reveal>
    </StepLayout>
  );
}

/** Petit signe abstrait : un cadran ouvert et son point lumineux. */
function RhythmGlyph() {
  return (
    <View style={styles.glyph}>
      <Svg width={22} height={22} viewBox="0 0 22 22">
        <Path d="M11 3a8 8 0 1 1-7.4 5" stroke={dm.lavender} strokeWidth={1.6} strokeLinecap="round" fill="none" />
        <Path d="M11 7a4 4 0 1 1-3.9 3.1" stroke={dm.violet} strokeOpacity={0.7} strokeWidth={1.4} strokeLinecap="round" fill="none" />
        <Circle cx={4.6} cy={6.2} r={1.8} fill="#FFFFFF" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  display: { alignItems: 'center', marginTop: space.xs },
  label: { color: dm.textMuted },
  valueBox: { height: 96, alignSelf: 'stretch' },
  value: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: space.xs,
  },
  placeholder: { color: dm.textMuted },
  unit: { ...type.eyebrow, fontSize: 13, letterSpacing: 2.4, color: dm.violet },
  hintBox: { height: 22, alignSelf: 'stretch' },
  hint: { ...type.body, position: 'absolute', left: 0, right: 0, textAlign: 'center' },
  picker: { marginHorizontal: -gutter, marginTop: -space.sm },
  info: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.lg },
  reflection: {
    borderRadius: radius.lg,
    backgroundImage: 'radial-gradient(circle at 0% 0%, rgba(151,133,255,0.16) 0%, rgba(151,133,255,0) 60%)',
  },
  glyph: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(151,133,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(151,133,255,0.25)',
  },
  infoText: { flex: 1, gap: 2 },
});
