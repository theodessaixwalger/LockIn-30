import { useRef, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { DaymarkCTA } from '@/components/daymark/cta';
import { Reveal, useSelection } from '@/components/daymark/motion';
import { dm, gutter, space, type } from '@/theme/daymark';
import { Footer, OrbPlace, type OrbSlot } from './layout';

const LINES = ['Your discipline.', 'Your progress.', 'Your life.'];

/**
 * 01 — Accueil : l'identité DAYMARK, sans rien demander. L'orbe est dessinée par l'onboarding, sous les écrans, pour
 * voyager d'un écran à l'autre : cet écran lui réserve sa place (`onOrbLayout`) et signale l'appui (`onStart`).
 */
export function WelcomeStep({
  next,
  onStart,
  onOrbLayout,
}: {
  next(): void;
  onStart(): void;
  onOrbLayout(slot: OrbSlot): void;
}) {
  const { width } = useWindowDimensions();
  const [leaving, setLeaving] = useState(false);
  const started = useRef(false);
  const shown = useSelection(!leaving);
  const headline = useAnimatedStyle(() => ({ opacity: shown.value }));
  // Chaque ligne tient sur une ligne, du plus petit au plus grand iPhone.
  const size = Math.min(type.displayLarge.fontSize, (width - 2 * gutter) / 8.4);

  // Le titre s'efface et l'orbe s'illumine, puis l'écran suivant entre.
  const start = () => {
    if (started.current) return;
    started.current = true;
    setLeaving(true);
    onStart();
    setTimeout(next, 260);
  };

  return (
    <View style={styles.root} testID="onboarding-welcome">
      <View style={styles.top}>
        <Reveal index={0}>
          <Text style={type.eyebrow}>A NEW CHAPTER STARTS HERE</Text>
        </Reveal>
        <Animated.View style={headline} accessible role="heading" accessibilityLabel={LINES.join(' ')}>
          {LINES.map((line, i) => (
            <Reveal key={line} index={i + 1}>
              <Text
                style={[type.displayLarge, { fontSize: size, lineHeight: Math.round(size * 1.1) }, i === 2 && styles.accent]}
                maxFontSizeMultiplier={1.2}
              >
                {line}
              </Text>
            </Reveal>
          ))}
        </Animated.View>
      </View>

      <OrbPlace style={styles.stage} label="Sphère de verre lumineuse entourée d'anneaux de chrome" onPlace={onOrbLayout} />

      <Reveal index={4} style={styles.description}>
        <Text style={type.body} maxFontSizeMultiplier={1.4}>
          Transforme tes intentions en actions concrètes. Chaque jour est une nouvelle occasion d’avancer.
        </Text>
      </Reveal>

      <Footer>
        <Reveal index={5} style={styles.actions}>
          <DaymarkCTA label="Commencer mon parcours" onPress={start} testID="onboarding-start" />
          <Text style={styles.footnote}>ONE DAY AT A TIME.</Text>
        </Reveal>
      </Footer>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  top: { paddingHorizontal: gutter, paddingTop: space.xl, gap: space.md },
  accent: { color: dm.violet, textShadowColor: 'rgba(151,133,255,0.45)', textShadowRadius: 18 },
  stage: { flex: 1, minHeight: 140, marginVertical: space.xs },
  description: { paddingHorizontal: gutter, maxWidth: 360 },
  actions: { gap: space.md },
  footnote: { ...type.eyebrow, color: dm.textMuted, textAlign: 'center', letterSpacing: 3 },
});
