import { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  ReduceMotion,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DaymarkBackground, type BackgroundVariant, type RhythmTone } from '@/components/daymark/background';
import { useOrbitClock } from '@/components/daymark/illustrations/orbit';
import { DisciplineOrb, TransformationOrb } from '@/components/daymark/illustrations/orbs';
import { screenEnter, screenExit } from '@/components/daymark/motion';
import { CommitmentStep } from '@/features/onboarding/commitment';
import { CompletionStep } from '@/features/onboarding/completion';
import { GoalStep } from '@/features/onboarding/goal';
import { OnboardingHeader } from '@/features/onboarding/header';
import type { OrbSlot } from '@/features/onboarding/layout';
import { ObstaclesStep } from '@/features/onboarding/obstacles';
import { RhythmStep } from '@/features/onboarding/rhythm';
import { useOnboarding } from '@/features/onboarding/use-onboarding';
import { WelcomeStep } from '@/features/onboarding/welcome';
import { STEP_COUNT, type OnboardingAnswers } from '@/services/onboardingService';
import { dm, motion } from '@/theme/daymark';

const VARIANTS: BackgroundVariant[] = ['welcome', 'selection', 'obstacles', 'commitment', 'rhythm', 'completion'];

/** La lumière de l'écran 05 suit le moment choisi ; une heure personnalisée prend celle de son moment. */
function toneOf({ preference, time }: OnboardingAnswers): RhythmTone | undefined {
  if (preference && preference !== 'custom') return preference;
  if (!time) return undefined;
  const hour = Number(time.slice(0, 2));
  return hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
}

/**
 * Onboarding DAYMARK : six étapes pilotées ici. Le fond et l'en-tête restent en place, seul le contenu change.
 * Les réponses et l'étape sont enregistrées à chaque changement (use-onboarding) ; l'enregistrement final ouvre l'app.
 */
export default function Onboarding() {
  const flow = useOnboarding();
  const { step, answers } = flow;
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const direction = useSharedValue(1);
  const [start, setStart] = useState<OrbSlot>();
  const [end, setEnd] = useState<OrbSlot>();
  const [stageTop, setStageTop] = useState(0);
  const [lit, setLit] = useState(false);
  const scroll = useSharedValue(0);

  const go = (to: number) => {
    direction.value = to > step ? 1 : -1;
    setLit(false);
    flow.goTo(to);
  };
  const next = () => go(step + 1);
  const back = step > 0 ? () => go(step - 1) : undefined;

  // Android : le bouton retour revient à l'étape précédente au lieu de quitter l'app.
  useEffect(() => {
    if (!back) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    return () => subscription.remove();
  });

  const props = { answers, update: flow.update, next, error: flow.error };
  const screens = [
    () => <WelcomeStep next={next} onStart={() => setLit(true)} onOrbLayout={setStart} />,
    () => <GoalStep {...props} />,
    () => <ObstaclesStep {...props} />,
    () => <CommitmentStep {...props} />,
    () => <RhythmStep {...props} />,
    () => (
      <CompletionStep answers={answers} error={flow.error} onComplete={flow.complete} onOrbLayout={setEnd} scroll={scroll} />
    ),
  ];
  // Les écrans donnent la place de l'orbe dans leur zone ; l'orbe est placée dans la page.
  const inPage = (slot?: OrbSlot) => (slot && stageTop ? { ...slot, y: slot.y + stageTop } : undefined);

  return (
    <View style={styles.root} testID="onboarding">
      <DaymarkBackground variant={VARIANTS[step]} tone={step === 4 ? toneOf(answers) : undefined} />
      <JourneyOrb step={step} start={inPage(start)} end={inPage(end)} stageTop={stageTop} scroll={scroll} lit={lit} />
      <View style={{ paddingTop: insets.top }}>
        <OnboardingHeader step={step} total={STEP_COUNT} onBack={back} />
      </View>
      <View style={styles.stage} onLayout={(e) => setStageTop(e.nativeEvent.layout.y)}>
        <Animated.View
          key={step}
          style={StyleSheet.absoluteFill}
          entering={screenEnter(direction, reduced)}
          exiting={screenExit(direction, reduced)}
        >
          {screens[step]()}
        </Animated.View>
      </View>
    </View>
  );
}

/**
 * L'orbe du parcours, la même du premier au dernier écran. Sur l'accueil, elle occupe la place que l'écran lui réserve ;
 * sur les écrans 02 à 05, elle reste dans le fond, en filigrane et en partie hors cadre, et ses anneaux s'alignent un
 * peu plus à chaque étape ; sur l'écran 06, elle redescend à la place de l'orbe finale et devient celle-ci en chemin.
 * Elle vole d'une place à l'autre, dans les deux sens, et ne touche le sol qu'à l'accueil et à l'écran 06.
 */
function JourneyOrb({
  step,
  start,
  end,
  stageTop,
  scroll,
  lit,
}: {
  step: number;
  start?: OrbSlot;
  end?: OrbSlot;
  stageTop: number;
  scroll: SharedValue<number>;
  lit: boolean;
}) {
  const { width, height } = useWindowDimensions();
  const reduced = useReducedMotion();
  // Escales : 0 accueil, 1 filigrane, 2 orbe finale.
  const stop = step === 0 ? 0 : step < 5 ? 1 : 2;
  const flight = useSharedValue(stop);
  const shown = useSharedValue(1);
  // Une horloge pour les deux orbes : elles tournent et flottent ensemble, et se fondent l'une dans l'autre sans saut.
  const clock = useOrbitClock(!reduced);
  useEffect(() => {
    // Animations réduites : withTiming saute à la fin, l'orbe réapparaît à sa nouvelle place dans un fondu.
    flight.value = withTiming(stop, { duration: motion.major, easing: motion.inOut });
    if (!reduced) return;
    shown.value = 0;
    shown.value = withTiming(1, { duration: motion.reveal, reduceMotion: ReduceMotion.Never });
  }, [stop, reduced, flight, shown]);
  // Au sol aux deux bouts du voyage, en l'air au filigrane.
  const lift = useDerivedValue(() => 1 - Math.abs(1 - flight.value));
  // L'orbe finale prend le relais pendant la première moitié de la descente, quand l'orbe est encore pâle.
  const relay = useDerivedValue(() => interpolate(flight.value, [1, 1.5], [0, 1], Extrapolation.CLAMP));
  // Bord haut du cadre : celui de la zone des écrans une fois l'orbe posée, pour qu'en défilant elle disparaisse sous
  // l'en-tête comme le contenu.
  const edge = useDerivedValue(() => interpolate(flight.value, [1, 2], [0, stageTop], Extrapolation.CLAMP));

  // Filigrane : plus large que l'écran, centré en haut à droite. L'orbe est dessinée à la taille de l'accueil, ou à
  // celle du filigrane en reprise après l'accueil ; une place encore inconnue se confond avec le filigrane.
  const mx = width * 0.94;
  const my = height * 0.22;
  const ms = Math.round(width * 1.1);
  const { x: sx, y: sy, size } = start ?? { x: mx, y: my, size: ms };
  const { x: ex, y: ey, size: es } = end ?? { x: mx, y: my, size };
  const frame = useAnimatedStyle(() => ({ transform: [{ translateY: edge.value }] }));
  const style = useAnimatedStyle(() => {
    const t = flight.value;
    const at = [0, 1, 2];
    return {
      // Pâle loin du sol : passée sous les cartes qui apparaissent, elle ne doit pas les gêner.
      opacity: shown.value * interpolate(t, [0, 0.5, 1, 1.5, 2], [1, 0.4, 0.2, 0.4, 1]),
      transform: [
        { translateX: interpolate(t, at, [sx, mx, ex]) - size / 2 },
        { translateY: interpolate(t, at, [sy, my, ey - scroll.value]) - size / 2 - edge.value },
        { scale: interpolate(t, at, [1, ms / size, es / size]) },
      ],
    };
  });
  const before = useAnimatedStyle(() => ({ opacity: 1 - relay.value }));
  const after = useAnimatedStyle(() => ({ opacity: relay.value }));

  if (stop === 0 && !start) return null;
  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, styles.clip, frame]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View testID="journey-orb" style={[styles.orb, { width: size, height: size }, style]}>
        <Animated.View style={[StyleSheet.absoluteFill, before]}>
          {/* Alignée d'un quart par écran, de 0 (accueil) à ¾ (écran 05) : la pose dont part l'orbe finale. */}
          <DisciplineOrb size={size} lit={lit} progress={Math.max(0, Math.min(step, 4) - 1) / 4} lift={lift} clock={clock} />
        </Animated.View>
        {/* Montée invisible dès l'écran 05 pour le relais, dans un sens comme dans l'autre ; dessinée à sa taille
            finale, elle est nette une fois posée. */}
        {step >= 4 ? (
          <Animated.View
            testID="journey-orb-final"
            style={[styles.orb, { left: (size - es) / 2, top: (size - es) / 2, width: es, height: es, transform: [{ scale: size / es }] }, after]}
          >
            <TransformationOrb size={es} aligned={step === 5} delay={motion.major} lift={lift} clock={clock} />
          </Animated.View>
        ) : null}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Le cadre de l'orbe, abaissé sur l'écran 06, ne doit pas allonger la page (web).
  root: { flex: 1, backgroundColor: dm.black, overflow: 'hidden' },
  stage: { flex: 1 },
  // Cadre de l'orbe : son débordement ne doit pas élargir la page (web).
  clip: { overflow: 'hidden' },
  orb: { position: 'absolute', left: 0, top: 0 },
});
