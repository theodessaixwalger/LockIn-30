import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { dm, motion } from '@/theme/daymark';
import { CheckReveal } from '../check';
import { useSelection, useSvgId } from '../motion';
import { Aura, ChromeBall, CoreGlow, GlassSphere, OrbitSystem, TAU, useAlignment, useOrbitClock, useSculpture, type Clock, type RingSpec } from './orbit';

/*
 * Les objets des écrans de l'app, sur le moteur 2.5D de l'onboarding (orbit.tsx) : ProgressCore (Today, Progress),
 * FocusCore (Focus Mode), RescueCore (Rescue Mode). Chacun a sa forme ; tous partagent chrome, verre et lumière violette.
 * Les anneaux de progression sont vus de face : une valeur se lit d'un coup d'œil, sans perspective.
 */

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Teintes des trois dimensions de la progression, reprises par les légendes. */
export const PROGRESS_TONES = {
  priorities: [dm.violet, dm.lavender],
  focus: [dm.blue, dm.violet],
  review: [dm.lavender, '#F3F1F8'],
} as const satisfies Record<string, readonly [string, string]>;

/** Anneau de progression vu de face, de midi dans le sens horaire : `fill` de 0 à 1. */
function Arc({
  size,
  radius,
  width,
  fill,
  tone,
}: {
  size: number;
  radius: number;
  width: number;
  fill: SharedValue<number>;
  tone: readonly [string, string];
}) {
  const id = useSvgId();
  const c = size / 2;
  const r = radius * size;
  const w = Math.max(2, width * size);
  const C = TAU * r;
  // Vide : rien, pas même le point d'un bout arrondi.
  const props = useAnimatedProps(() => ({ strokeDashoffset: C * (1 - fill.value), strokeOpacity: fill.value > 0.002 ? 1 : 0 }));
  return (
    <Svg width={size} height={size} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={tone[0]} />
          <Stop offset="1" stopColor={tone[1]} />
        </LinearGradient>
      </Defs>
      {/* Piste : un filet sombre bordé d'un liseré clair, comme une gorge usinée. */}
      <Circle cx={c} cy={c} r={r} stroke="rgba(255,255,255,0.065)" strokeWidth={w} fill="none" />
      <Circle cx={c} cy={c} r={r + w / 2} stroke="rgba(255,255,255,0.09)" strokeWidth={0.75} fill="none" />
      <AnimatedCircle
        cx={c}
        cy={c}
        r={r}
        stroke={`url(#${id})`}
        strokeWidth={w}
        strokeLinecap="round"
        fill="none"
        strokeDasharray={`${C} ${C}`}
        animatedProps={props}
        transform={`rotate(-90 ${c} ${c})`}
      />
    </Svg>
  );
}

/** Remplissage animé vers `value` (null : vide). */
function useFill(value: number | null, delay: number) {
  const fill = useSharedValue(0);
  useEffect(() => {
    fill.value = withDelay(delay, withTiming(Math.min(1, Math.max(0, value ?? 0)), { duration: 1100, easing: motion.out }));
  }, [value, delay, fill]);
  return fill;
}

/** Lumière du noyau : suit `level` ; une impulsion quand il augmente (une priorité vient d'être cochée). */
function useCoreLight(level: number) {
  const lit = useSharedValue(level);
  const previous = useRef(level);
  useEffect(() => {
    const rising = level > previous.current + 1e-6;
    previous.current = level;
    lit.value = rising
      ? withSequence(withTiming(level + 0.5, { duration: 260, easing: motion.out }), withTiming(level, { duration: 900, easing: motion.inOut }))
      : withTiming(level, { duration: 600, easing: motion.inOut });
  }, [level, lit]);
  return lit;
}

const PROGRESS_ORBIT: RingSpec[] = [
  {
    radius: 0.47,
    width: 0.026,
    material: 'chrome',
    tilt: -14,
    squash: 0.24,
    turns: 1,
    from: { tilt: -14, squash: 0.04 },
    bead: { size: 0.065, turns: 2, phase: 0.1 },
  },
];

function ProgressArcs({ size, values, delay }: { size: number; values: (number | null)[]; delay: number }) {
  const single = values.length === 1;
  const tones = [PROGRESS_TONES.priorities, PROGRESS_TONES.focus, PROGRESS_TONES.review];
  const radii = single ? [0.34] : [0.42, 0.355, 0.29];
  return (
    <>
      {values.map((value, i) => (
        <ProgressArc key={i} size={size} radius={radii[i]} width={single ? 0.04 : 0.03} value={value} tone={tones[i]} delay={delay + 300 + i * 140} />
      ))}
    </>
  );
}

function ProgressArc({
  value,
  delay,
  ...arc
}: {
  size: number;
  radius: number;
  width: number;
  value: number | null;
  tone: readonly [string, string];
  delay: number;
}) {
  return <Arc {...arc} fill={useFill(value, delay)} />;
}

/**
 * ProgressCore : noyau de verre violet, anneau orbital de chrome à rotation très lente, anneaux de progression et halo.
 * Une valeur (Today : priorités accomplies) ou trois (Progress : priorités, focus, bilans), de 0 à 1 ; null : anneau
 * vide. Le noyau s'éclaire avec la progression et pulse quand elle augmente. Aucun score global n'est calculé : la
 * lumière suit la moyenne des valeurs connues, rien n'est affiché.
 */
export function ProgressCore({ size, values, delay = 0 }: { size: number; values: (number | null)[]; delay?: number }) {
  const { clock, enter, style } = useSculpture(size, delay);
  const known = values.filter((v): v is number => v != null);
  const lit = useCoreLight(known.length ? known.reduce((a, b) => a + b, 0) / known.length : 0);
  return (
    <Animated.View style={[{ width: size, height: size }, style]}>
      <Aura size={size} scale={1.05} opacity={0.26} enter={enter} lit={lit} />
      <ProgressArcs size={size} values={values} delay={delay} />
      <OrbitSystem size={size} rings={PROGRESS_ORBIT} clock={clock} enter={enter}>
        <GlassSphere size={size} r={values.length === 1 ? 0.24 : 0.2} clock={clock} enter={enter} lit={lit} />
      </OrbitSystem>
    </Animated.View>
  );
}

export type CoreState = 'idle' | 'running' | 'paused' | 'done';

const FOCUS_RINGS: RingSpec[] = [
  {
    radius: 0.36,
    width: 0.032,
    material: 'chrome',
    tilt: -24,
    squash: 0.36,
    turns: 1,
    bright: true,
    from: { tilt: -24, squash: 0.06 },
    to: { tilt: -8, squash: 0.2 },
    // La sphère secondaire, décalée, qui parcourt l'anneau.
    bead: { size: 0.085, turns: 2, phase: 0.15 },
  },
  { radius: 0.3, width: 0.024, material: 'chrome', tilt: 32, squash: 0.42, turns: -1, from: { tilt: 32, squash: 0.06 }, to: { tilt: -8, squash: 0.2 } },
];

/** Paramètres partagés par FocusCore et RescueCore : horloge figée en pause, atténuation, impulsion de fin. */
function useSessionCore(size: number, state: CoreState | 'launching') {
  const reduced = useReducedMotion();
  const clock = useOrbitClock(!reduced && state !== 'paused');
  const { enter, style } = useSculpture(size, 0, clock);
  const dim = useSelection(state === 'paused');
  const lit = useSharedValue(0);
  useEffect(() => {
    lit.value =
      state === 'done'
        ? withSequence(withTiming(1.25, { duration: 320, easing: motion.out }), withTiming(0.6, { duration: 1300, easing: motion.inOut }))
        : withTiming(state === 'running' || state === 'launching' ? 0.35 : 0, { duration: 700, easing: motion.inOut });
  }, [state, lit]);
  const halo = useAnimatedStyle(() => ({ opacity: 1 - 0.55 * dim.value }));
  return { clock, enter, style, dim, lit, halo };
}

function DoneCheck({ size, visible }: { size: number; visible: boolean }) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.center]}>
      <View style={styles.checkGlow}>
        <CheckReveal visible={visible} size={size * 0.17} color="#FFFFFF" strokeWidth={2.4} delay={450} />
      </View>
    </View>
  );
}

/**
 * FocusCore : noyau de verre violet, sphère secondaire décalée, deux anneaux de chrome elliptiques, anneau de
 * progression du violet au lavande, halo. Au repos : la composition de base. En cours : rotation, anneau calé sur le
 * minuteur (`progress`). En pause : rotation figée, cœur et halo atténués. Terminé : anneaux alignés, pulsation, coche.
 */
export function FocusCore({ size, state, progress }: { size: number; state: CoreState; progress: SharedValue<number> }) {
  const { clock, enter, style, dim, lit, halo } = useSessionCore(size, state);
  const pose = useAlignment(state === 'done' ? 2 : 1);
  return (
    <Animated.View style={[{ width: size, height: size }, style]}>
      <Animated.View style={[StyleSheet.absoluteFill, halo]}>
        <Aura size={size} scale={1.15} opacity={0.36} enter={enter} lit={lit} />
      </Animated.View>
      <Arc size={size} radius={0.455} width={0.02} fill={progress} tone={PROGRESS_TONES.priorities} />
      <OrbitSystem size={size} rings={FOCUS_RINGS} clock={clock} enter={enter} pose={pose}>
        <GlassSphere size={size} r={0.2} clock={clock} enter={enter} lit={lit} dim={dim} />
      </OrbitSystem>
      <DoneCheck size={size} visible={state === 'done'} />
    </Animated.View>
  );
}

const RESCUE_RINGS: RingSpec[] = [
  { radius: 0.35, width: 0.03, material: 'chrome', tilt: -10, squash: 0.3, turns: 1, bright: true, from: { tilt: 48, squash: 0.62 } },
  { radius: 0.28, width: 0.026, material: 'glass', tilt: -10, squash: 0.3, turns: -1, from: { tilt: -56, squash: 0.5 } },
];

/** Particules qui convergent vers le noyau : un angle, une vitesse entière (allers par période), une phase. */
const SPARKS = [
  { a: 0.02, k: 31, p: 0.0, s: 3 },
  { a: 0.14, k: 37, p: 0.4, s: 2 },
  { a: 0.27, k: 29, p: 0.7, s: 2.5 },
  { a: 0.36, k: 41, p: 0.2, s: 2 },
  { a: 0.49, k: 33, p: 0.55, s: 3 },
  { a: 0.6, k: 39, p: 0.85, s: 2 },
  { a: 0.71, k: 30, p: 0.3, s: 2.5 },
  { a: 0.83, k: 43, p: 0.65, s: 2 },
  { a: 0.93, k: 35, p: 0.1, s: 3 },
];

function Spark({ spark, size, clock, on }: { spark: (typeof SPARKS)[number]; size: number; clock: Clock; on: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const raw = clock.value * spark.k + spark.p;
    const t = raw - Math.floor(raw);
    const r = (0.47 - 0.3 * t) * size;
    const a = TAU * spark.a;
    return {
      opacity: on.value * Math.sin(Math.PI * t) * 0.9,
      transform: [{ translateX: r * Math.cos(a) }, { translateY: r * Math.sin(a) * 0.86 }, { scale: 1.15 - 0.6 * t }],
    };
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          left: size / 2 - spark.s / 2,
          top: size / 2 - spark.s / 2,
          width: spark.s,
          height: spark.s,
          borderRadius: spark.s / 2,
          backgroundColor: '#F3F0FF',
          boxShadow: `0 0 ${spark.s * 3}px rgba(185,171,255,0.95)`,
        },
        style,
      ]}
    />
  );
}

export type RescueCoreState = CoreState | 'launching';

/**
 * RescueCore : noyau de chrome, deux anneaux concentriques, halo violet plus intense, particules qui convergent vers
 * le noyau, lumière concentrée. Au lancement : les anneaux s'alignent, puis le noyau s'allume (l'écran démarre ensuite
 * le minuteur et affiche les contrôles). Même vocabulaire que FocusCore en pause et à la fin.
 */
export function RescueCore({ size, state, progress }: { size: number; state: RescueCoreState; progress?: SharedValue<number> }) {
  const { clock, enter, style, lit, halo } = useSessionCore(size, state);
  const pose = useAlignment(state === 'idle' ? 0.12 : 1);
  // Le noyau s'allume une fois les anneaux presque alignés.
  const core = useAnimatedStyle(() => ({
    opacity: interpolate(pose.value, [0.55, 1], [0.25, 1], Extrapolation.CLAMP) * (0.75 + 0.25 * Math.min(1, lit.value + 0.4)),
    transform: [{ scale: 0.9 + 0.16 * Math.min(1.25, lit.value) }],
  }));
  const on = useSharedValue(0);
  useEffect(() => {
    on.value = withTiming(state === 'paused' ? 0.25 : 1, { duration: 700 });
  }, [state, on]);
  const g = size * 0.5;
  const b = size * 0.26;
  return (
    <Animated.View style={[{ width: size, height: size }, style]}>
      <Animated.View style={[StyleSheet.absoluteFill, halo]}>
        <Aura size={size} scale={1.2} opacity={0.5} enter={enter} lit={lit} />
      </Animated.View>
      {progress ? <Arc size={size} radius={0.455} width={0.02} fill={progress} tone={PROGRESS_TONES.priorities} /> : null}
      {SPARKS.map((spark, i) => (
        <Spark key={i} spark={spark} size={size} clock={clock} on={on} />
      ))}
      <OrbitSystem size={size} rings={RESCUE_RINGS} clock={clock} enter={enter} pose={pose}>
        <Animated.View style={[{ position: 'absolute', left: (size - g) / 2, top: (size - g) / 2 }, core]}>
          <CoreGlow size={g} />
        </Animated.View>
        <View style={{ position: 'absolute', left: (size - b) / 2, top: (size - b) / 2 }}>
          <ChromeBall size={b} />
        </View>
      </OrbitSystem>
      <DoneCheck size={size} visible={state === 'done'} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  checkGlow: { borderRadius: 999, boxShadow: '0 0 24px rgba(185,171,255,0.85)' },
});
