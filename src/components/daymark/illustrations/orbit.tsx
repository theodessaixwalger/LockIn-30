import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import { dm, motion } from '@/theme/daymark';
import { AmbientGlow } from '../background';
import { useSvgId } from '../motion';

/*
 * Moteur 2.5D des illustrations DAYMARK (Style.md §12-13), sans moteur 3D : SVG (dégradés radiaux et linéaires,
 * couches superposées) et transformations Reanimated des vues (rotation, aplatissement en perspective, échelle).
 *
 * Toutes les animations continues dérivent d'une seule horloge de PERIOD ms, avec des fréquences entières :
 * la boucle se referme sans à-coup.
 */
const PERIOD = 120_000;
export const TAU = Math.PI * 2;

export type Clock = SharedValue<number>;

/** Horloge 0 → 1 en boucle. Immobile (0) quand `active` est faux : animations réduites. */
/** Faux : les horloges du sous-arbre s'arrêtent là où elles sont (onglet masqué, écran quitté). */
export const ClocksRunning = createContext(true);

export function useOrbitClock(active: boolean): Clock {
  const clock = useSharedValue(0);
  const visible = useContext(ClocksRunning);
  const running = active && visible;
  useEffect(() => {
    if (!running) return;
    // Repart d'où l'horloge s'était arrêtée (pause, onglet quitté) : finit le tour, puis boucle de 0 à 1. Les
    // fréquences étant entières, 1 et 0 donnent la même image : pas de saut.
    clock.value = withSequence(
      withTiming(1, { duration: (1 - clock.value) * PERIOD, easing: Easing.linear }),
      withRepeat(withSequence(withTiming(0, { duration: 0 }), withTiming(1, { duration: PERIOD, easing: Easing.linear })), -1, false),
    );
    return () => cancelAnimation(clock);
  }, [running, clock]);
  return clock;
}

/** Progression d'entrée 0 → 1 ; déjà à 1 quand les animations sont réduites. */
export function useEntrance(reduced: boolean, delay = 0, duration = 900) {
  const enter = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    if (!reduced) enter.value = withDelay(delay, withTiming(1, { duration, easing: motion.out }));
  }, [reduced, delay, duration, enter]);
  return enter;
}

const FLOAT = 0.012;

/** Flottement d'une sculpture, en fraction de sa taille ; positif : vers le bas. */
export function floatAt(clock: number) {
  'worklet';
  return Math.sin(TAU * clock * 15) * FLOAT;
}

/**
 * Une sculpture : horloge, entrée (fondu, légère montée en échelle) et flottement lent de l'ensemble. `shared` : l'horloge
 * d'une autre sculpture, pour tourner et flotter avec elle.
 */
export function useSculpture(size: number, delay = 0, shared?: Clock) {
  const reduced = useReducedMotion();
  const own = useOrbitClock(!reduced && !shared);
  const clock = shared ?? own;
  const enter = useEntrance(reduced, delay);
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(enter.value, [0, 0.45], [0, 1], Extrapolation.CLAMP),
    transform: [{ translateY: floatAt(clock.value) * size }, { scale: interpolate(enter.value, [0, 1], [0.9, 1]) }],
  }));
  return { clock, enter, style };
}

/**
 * Alignement des anneaux, de leur position de départ (`from`) vers leur place : 0 → `to`. Indépendant de l'entrée, pour
 * que l'orbe apparaisse d'abord, puis s'aligne. Immédiat quand les animations sont réduites.
 */
export function useAlignment(to: number, delay = 0) {
  const reduced = useReducedMotion();
  const align = useSharedValue(reduced ? to : 0);
  useEffect(() => {
    align.value = reduced ? to : withDelay(delay, withTiming(to, { duration: 1400, easing: motion.inOut }));
  }, [to, delay, reduced, align]);
  return align;
}

export const square = (size: number): ViewStyle => ({ position: 'absolute', left: 0, top: 0, width: size, height: size });

/** Un anneau dans son plan : rayon et épaisseur en fractions de la taille de la scène. */
export interface RingSpec {
  radius: number;
  width: number;
  material: 'chrome' | 'glass' | 'disc';
  /** Inclinaison du plan (degrés) et aplatissement (petit axe / grand axe) : la perspective. */
  tilt: number;
  squash: number;
  /** Tours par période d'horloge : entier, son signe donne le sens. 0 : immobile. */
  turns: number;
  /** Position de départ : l'anneau pivote (et change de rayon, si `radius` est donné) jusqu'à sa place. */
  from?: { tilt: number; squash: number; radius?: number };
  /** Position alignée, au-delà de sa place : l'orbe d'accueil s'aligne au fil du parcours. */
  to?: { tilt: number; squash: number; radius?: number };
  /** Chrome plus contrasté (orbe finale). */
  bright?: boolean;
  /** Bille de chrome qui parcourt l'anneau : diamètre (fraction de la scène), tours par période (entier), départ (fraction de tour). */
  bead?: { size: number; turns: number; phase: number };
}

/**
 * Pose d'un anneau (inclinaison en degrés, aplatissement, rayon) : 0 au départ (`from`), 1 à sa place, 2 aligné
 * (`to`). L'anneau, sa bille et son ombre la lisent tous trois ici.
 */
export function ringPose(ring: RingSpec, pose: number) {
  'worklet';
  const from = ring.from ?? ring;
  const to = ring.to ?? ring;
  const at = [0, 1, 2];
  return {
    tilt: interpolate(pose, at, [from.tilt, ring.tilt, to.tilt]),
    squash: interpolate(pose, at, [from.squash, ring.squash, to.squash]),
    radius: interpolate(pose, at, [from.radius ?? ring.radius, ring.radius, to.radius ?? ring.radius]),
  };
}

/**
 * Système orbital : la moitié arrière de chaque anneau, puis `children` (la sphère), puis la moitié avant.
 * Les anneaux passent ainsi derrière puis devant l'objet central. Leur position suit `pose` s'il est donné
 * (voir ringPose), sinon l'entrée.
 */
export function OrbitSystem({
  size,
  rings,
  clock,
  enter,
  pose = enter,
  children,
}: {
  size: number;
  rings: RingSpec[];
  clock: Clock;
  enter: SharedValue<number>;
  pose?: SharedValue<number>;
  children?: ReactNode;
}) {
  return (
    <View pointerEvents="none" style={square(size)}>
      {rings.map((ring, i) => (
        <RingHalf key={`back${i}`} ring={ring} size={size} clock={clock} enter={enter} pose={pose} front={false} />
      ))}
      {children}
      {rings.map((ring, i) => (
        <RingHalf key={`front${i}`} ring={ring} size={size} clock={clock} enter={enter} pose={pose} front />
      ))}
    </View>
  );
}

function RingHalf({
  ring,
  size,
  clock,
  enter,
  pose,
  front,
}: {
  ring: RingSpec;
  size: number;
  clock: Clock;
  enter: SharedValue<number>;
  pose: SharedValue<number>;
  front: boolean;
}) {
  const tilt = useAnimatedStyle(() => ({ transform: [{ rotate: `${ringPose(ring, pose.value).tilt}deg` }] }));
  // Le cercle est dessiné à son rayon de repos : un autre rayon s'obtient à l'échelle.
  const squash = useAnimatedStyle(() => {
    const { squash: k, radius } = ringPose(ring, pose.value);
    const s = radius / ring.radius;
    return { transform: [{ scaleX: s }, { scaleY: s * k }] };
  });
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${clock.value * 360 * ring.turns}deg` }] }));

  // Le cercle tourne dans son plan, puis le plan est aplati et incliné : le mouvement reste en perspective.
  const art = (
    <Animated.View style={[square(size), squash]}>
      <Animated.View style={[square(size), spin]}>
        <RingArt ring={ring} size={size} />
      </Animated.View>
    </Animated.View>
  );
  // Moitié haute du plan incliné : la plus lointaine, derrière l'objet central ; moitié basse : devant.
  // Chaque moitié n'est dessinée qu'une fois : posée sur l'anneau entier, la moitié avant doublerait son opacité
  // et l'anneau paraîtrait coupé aux deux jonctions.
  return (
    <>
      <Animated.View style={[square(size), tilt]}>
        <View style={[square(size), { top: front ? size / 2 : 0, height: size / 2, overflow: 'hidden' }]}>
          <View style={[square(size), { top: front ? -size / 2 : 0 }]}>{art}</View>
        </View>
      </Animated.View>
      {ring.bead ? (
        <Bead ring={ring} bead={ring.bead} size={size} clock={clock} enter={enter} pose={pose} front={front} />
      ) : null}
    </>
  );
}

/**
 * Bille de chrome qui parcourt son anneau à son propre rythme. Elle suit la perspective de l'anneau mais reste ronde
 * (c'est une sphère) et grossit un peu en avançant. Chaque moitié d'anneau porte sa copie, visible seulement de son
 * côté : la bille passe derrière puis devant la sphère avec l'anneau, et la bascule se fait hors de la sphère.
 */
function Bead({
  ring,
  bead,
  size,
  clock,
  enter,
  pose,
  front,
}: {
  ring: RingSpec;
  bead: NonNullable<RingSpec['bead']>;
  size: number;
  clock: Clock;
  enter: SharedValue<number>;
  pose: SharedValue<number>;
  front: boolean;
}) {
  const d = bead.size * size;
  const style = useAnimatedStyle(() => {
    // Même chaîne que l'anneau : position sur le cercle, aplatissement, puis inclinaison du plan.
    const { tilt, squash: k, radius } = ringPose(ring, pose.value);
    const t = (tilt * Math.PI) / 180;
    const r = radius * size;
    const a = TAU * (clock.value * bead.turns + bead.phase);
    const x = r * Math.cos(a);
    const y = k * r * Math.sin(a);
    const near = Math.sin(a) > 0;
    return {
      opacity: near === front ? interpolate(enter.value, [0.7, 1], [0, 1], Extrapolation.CLAMP) : 0,
      transform: [
        { translateX: x * Math.cos(t) - y * Math.sin(t) },
        { translateY: x * Math.sin(t) + y * Math.cos(t) },
        { scale: 1 + 0.14 * Math.sin(a) },
      ],
    };
  });
  return (
    <Animated.View style={[{ position: 'absolute', left: (size - d) / 2, top: (size - d) / 2, width: d, height: d }, style]}>
      <ChromeBall size={d} />
    </Animated.View>
  );
}

/** Bille chromée : ciel clair en haut, horizon sombre sous le centre, sol violet éclairé en bas, reflet net. */
export function ChromeBall({ size: d }: { size: number }) {
  const id = useSvgId();
  return (
    <Svg width={d} height={d}>
      <Defs>
        <LinearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="0.38" stopColor="#C4BAFF" />
          <Stop offset="0.54" stopColor="#0E0C18" />
          <Stop offset="0.8" stopColor="#5A4FC0" />
          <Stop offset="1" stopColor="#E6E1FF" />
        </LinearGradient>
        <RadialGradient id={`${id}s`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={d / 2} cy={d / 2} r={d / 2 - 0.5} fill={`url(#${id}b)`} stroke="#05060A" strokeOpacity={0.55} strokeWidth={1} />
      <Circle cx={d * 0.37} cy={d * 0.3} r={d * 0.22} fill={`url(#${id}s)`} />
    </Svg>
  );
}

/** Bande en arc (centre c) entre deux rayons et deux angles en degrés : un reflet qui épouse la courbure d'une sphère. */
export function arcBand(c: number, r1: number, r2: number, from: number, to: number) {
  const p = (r: number, a: number) => `${c + r * Math.cos((a * Math.PI) / 180)} ${c + r * Math.sin((a * Math.PI) / 180)}`;
  return `M ${p(r2, from)} A ${r2} ${r2} 0 0 1 ${p(r2, to)} L ${p(r1, to)} A ${r1} ${r1} 0 0 0 ${p(r1, from)} Z`;
}

// Métal poli : blancs purs contre noirs profonds, transitions courtes, reflets violets. Un gris moyen lirait plat.
export const CHROME: [number, string][] = [
  [0, '#2B2840'],
  [0.08, '#F7F5FF'],
  [0.16, '#A49CD6'],
  [0.25, '#0E0C18'],
  [0.36, '#7D72D8'],
  [0.45, '#EDE9FF'],
  [0.5, '#FFFFFF'],
  [0.57, '#7F78AE'],
  [0.68, '#0B0A13'],
  [0.8, '#9A8CFF'],
  [0.9, '#F2EFFF'],
  [1, '#3A3556'],
];
const CHROME_BRIGHT: [number, string][] = [
  [0, '#4A4566'],
  [0.08, '#FFFFFF'],
  [0.18, '#C6BFF0'],
  [0.27, '#151324'],
  [0.38, '#B3A8FF'],
  [0.46, '#FFFFFF'],
  [0.54, '#FFFFFF'],
  [0.62, '#8E86C4'],
  [0.71, '#110F1C'],
  [0.82, '#C2B8FF'],
  [0.91, '#FFFFFF'],
  [1, '#5A5480'],
];

function RingArt({ ring, size }: { ring: RingSpec; size: number }) {
  const id = useSvgId();
  const c = size / 2;
  const r = ring.radius * size;
  const w = ring.width * size;
  const circle = (radius: number, stroke: string, width: number, opacity = 1) => (
    <Circle cx={c} cy={c} r={radius} stroke={stroke} strokeWidth={width} strokeOpacity={opacity} fill="none" />
  );

  if (ring.material === 'disc') {
    return (
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id={`${id}d`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={dm.lavender} stopOpacity={0.02} />
            <Stop offset="0.75" stopColor={dm.lavender} stopOpacity={0.05} />
            <Stop offset="1" stopColor={dm.lavender} stopOpacity={0.16} />
          </RadialGradient>
          <LinearGradient id={`${id}e`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.5} />
            <Stop offset="0.5" stopColor={dm.lavender} stopOpacity={0.08} />
            <Stop offset="1" stopColor={dm.violet} stopOpacity={0.45} />
          </LinearGradient>
        </Defs>
        <Circle cx={c} cy={c} r={r} fill={`url(#${id}d)`} />
        {circle(r - 0.75, `url(#${id}e)`, 1.5)}
      </Svg>
    );
  }

  if (ring.material === 'glass') {
    return (
      <Svg width={size} height={size}>
        <Defs>
          <LinearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.85} />
            <Stop offset="0.26" stopColor={dm.lavender} stopOpacity={0.22} />
            <Stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0.08} />
            <Stop offset="0.74" stopColor={dm.violet} stopOpacity={0.6} />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0.8} />
          </LinearGradient>
          <RadialGradient id={`${id}l`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
            <Stop offset="0.4" stopColor={dm.lavender} stopOpacity={0.6} />
            <Stop offset="1" stopColor={dm.lavender} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        {circle(r, `url(#${id}g)`, w)}
        {circle(r + w / 2 - 0.5, '#FFFFFF', 1, 0.55)}
        {circle(r - w / 2 + 0.5, dm.lavender, 0.9, 0.45)}
        <Circle cx={c + r} cy={c} r={Math.max(w * 1.4, 3)} fill={`url(#${id}l)`} />
      </Svg>
    );
  }

  const stops = ring.bright ? CHROME_BRIGHT : CHROME;
  return (
    <Svg width={size} height={size}>
      <Defs>
        <LinearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="1">
          {stops.map(([offset, color]) => (
            <Stop key={offset} offset={offset} stopColor={color} />
          ))}
        </LinearGradient>
        <LinearGradient id={`${id}h`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
          <Stop offset="0.45" stopColor="#FFFFFF" stopOpacity={0.25} />
          <Stop offset="0.62" stopColor={dm.lavender} stopOpacity={0.7} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0.35} />
        </LinearGradient>
        <RadialGradient id={`${id}s`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
          <Stop offset="0.35" stopColor="#FFFFFF" stopOpacity={0.5} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      {/* Section d'un tube : corps métallique, arête sombre extérieure, arête intérieure, filet spéculaire. */}
      {circle(r, `url(#${id}m)`, w)}
      {circle(r + w * 0.4, '#05060A', w * 0.2, 0.7)}
      {circle(r - w * 0.4, '#05060A', w * 0.2, 0.4)}
      {circle(r - w * 0.14, `url(#${id}h)`, Math.max(w * 0.16, 1))}
      <Circle cx={c + r * Math.cos(0.6)} cy={c + r * Math.sin(0.6)} r={w * 1.1} fill={`url(#${id}s)`} />
      <Circle cx={c + r * Math.cos(3.6)} cy={c + r * Math.sin(3.6)} r={w * 0.8} fill={`url(#${id}s)`} />
    </Svg>
  );
}

// Frange de dispersion côté ombre, du bord vers le cœur : rose, bleu azur, violet. dm.blue est trop proche du violet
// pour qu'un spectre se lise ; ces deux teintes ne servent qu'ici.
const FRINGE = [
  ['p', '#FF9BE0'],
  ['u', '#7DB4FF'],
  ['v', dm.violet],
] as const;

/**
 * Sphère de verre : centre transparent, bande sombre de réfraction près du bord, liseré de Fresnel, reflet net d'une
 * fenêtre, cœur lumineux violet qui respire, caustique en bas, frange prismatique. Le reflet net et le contraste
 * centre clair / bord sombre / liseré blanc font lire du verre plutôt qu'un disque violet.
 */
export function GlassSphere({
  size,
  r,
  clock,
  enter,
  lit,
  strength = 1,
  dim,
}: {
  size: number;
  /** Rayon, en fraction de la taille. */
  r: number;
  clock: Clock;
  enter: SharedValue<number>;
  /** 0 → 1 : la sphère s'illumine (appui sur le CTA d'accueil). */
  lit?: SharedValue<number>;
  /** Intensité du cœur. */
  strength?: number;
  /** 0 → 1 : le cœur s'atténue (session en pause). */
  dim?: SharedValue<number>;
}) {
  const id = useSvgId();
  const c = size / 2;
  const R = r * size;
  // Cœur contenu dans la sphère : un halo plus large la teinterait entière de violet et effacerait le verre.
  const coreSize = R * (1.4 + 0.3 * (strength - 1));
  const f = R * 0.026;

  const core = useAnimatedStyle(() => {
    const breath = Math.sin(TAU * clock.value * 24);
    const on = interpolate(enter.value, [0.3, 1], [0, 1], Extrapolation.CLAMP);
    const boost = lit ? lit.value : 0;
    return {
      opacity: on * (0.88 + 0.12 * breath) * (dim ? 1 - 0.62 * dim.value : 1),
      transform: [{ scale: 0.96 + 0.045 * breath + 0.22 * boost }],
    };
  });

  return (
    <View pointerEvents="none" style={square(size)}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={`${id}b`} cx="50%" cy="50%" r="50%" fx="36%" fy="30%">
            <Stop offset="0" stopColor="#C9BFFF" stopOpacity={0.08} />
            <Stop offset="0.55" stopColor="#14112B" stopOpacity={0.3} />
            <Stop offset="0.8" stopColor="#0B0918" stopOpacity={0.5} />
            <Stop offset="0.92" stopColor="#3A3190" stopOpacity={0.45} />
            <Stop offset="0.97" stopColor={dm.lavender} stopOpacity={0.7} />
            <Stop offset="1" stopColor="#F6F4FF" stopOpacity={0.95} />
          </RadialGradient>
          <RadialGradient id={`${id}d`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#05060A" stopOpacity={0.7} />
            <Stop offset="1" stopColor="#05060A" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={c} cy={c} r={R} fill={`url(#${id}b)`} />
        <Ellipse cx={c} cy={c + R * 0.22} rx={R * 0.84} ry={R * 0.5} fill={`url(#${id}d)`} />
      </Svg>
      <Animated.View style={[{ position: 'absolute', left: c - coreSize / 2, top: c - coreSize / 2 }, core]}>
        <CoreGlow size={coreSize} />
      </Animated.View>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={`${id}s`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
            <Stop offset="0.45" stopColor="#FFFFFF" stopOpacity={0.5} />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={`${id}c`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={dm.lavender} stopOpacity={0.85} />
            <Stop offset="1" stopColor={dm.lavender} stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
            <Stop offset="0.42" stopColor="#FFFFFF" stopOpacity={0.2} />
            <Stop offset="0.62" stopColor={dm.lavender} stopOpacity={0.25} />
            <Stop offset="1" stopColor={dm.lavender} stopOpacity={0.95} />
          </LinearGradient>
          <LinearGradient id={`${id}w`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.95} />
            <Stop offset="0.65" stopColor="#FFFFFF" stopOpacity={0.35} />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0.08} />
          </LinearGradient>
          {FRINGE.map(([key, color]) => (
            <LinearGradient key={key} id={`${id}${key}`} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0.55" stopColor={color} stopOpacity={0} />
              <Stop offset="0.8" stopColor={color} stopOpacity={0.5} />
              <Stop offset="1" stopColor={color} stopOpacity={0.35} />
            </LinearGradient>
          ))}
        </Defs>
        <Ellipse cx={c + R * 0.12} cy={c + R * 0.62} rx={R * 0.56} ry={R * 0.2} fill={`url(#${id}c)`} />
        {/* Reflet d'une fenêtre à deux panneaux, en haut à gauche, côté lumière. */}
        <Path d={arcBand(c, R * 0.64, R * 0.86, 198, 246)} fill={`url(#${id}w)`} />
        <Path d={arcBand(c, R * 0.64, R * 0.86, 251, 263)} fill={`url(#${id}w)`} opacity={0.5} />
        <Circle cx={c + R * 0.75 * Math.cos(3.72)} cy={c + R * 0.75 * Math.sin(3.72)} r={R * 0.06} fill={`url(#${id}s)`} />
        <Circle cx={c + R * 0.5} cy={c + R * 0.44} r={R * 0.07} fill={`url(#${id}s)`} opacity={0.65} />
        {/* Bandes qui se chevauchent : les teintes se fondent au lieu de former des rayures. */}
        {FRINGE.map(([key], i) => (
          <Circle key={key} cx={c} cy={c} r={R - 2 - f * (i + 0.5)} stroke={`url(#${id}${key})`} strokeWidth={f * 1.6} fill="none" />
        ))}
        <Circle cx={c} cy={c} r={R - 1} stroke={`url(#${id}r)`} strokeWidth={2} fill="none" />
      </Svg>
    </View>
  );
}

/** Lumière intérieure : blanc au centre, lavande puis violet, intégrée à l'objet plutôt qu'en néon. */
export function CoreGlow({ size }: { size: number }) {
  const id = useSvgId();
  return (
    <Svg width={size} height={size}>
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
          <Stop offset="0.12" stopColor="#EEE9FF" stopOpacity={0.95} />
          <Stop offset="0.3" stopColor={dm.lavender} stopOpacity={0.78} />
          <Stop offset="0.55" stopColor={dm.violet} stopOpacity={0.36} />
          <Stop offset="0.8" stopColor={dm.purple} stopOpacity={0.1} />
          <Stop offset="1" stopColor={dm.purple} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#${id})`} />
    </Svg>
  );
}

/** Halo violet derrière l'objet ; `lit` l'intensifie. */
export function Aura({
  size,
  scale = 1.1,
  opacity = 0.42,
  enter,
  lit,
}: {
  size: number;
  scale?: number;
  opacity?: number;
  enter: SharedValue<number>;
  lit?: SharedValue<number>;
}) {
  const d = size * scale;
  const style = useAnimatedStyle(() => ({ opacity: enter.value * (opacity + 0.35 * (lit ? lit.value : 0)) }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: (size - d) / 2, top: (size - d) / 2 }, style]}>
      <AmbientGlow color={dm.violet} size={d} />
    </Animated.View>
  );
}

/** Ombre portée très douce sous la composition, avec le reflet violet du cœur. */
export function Floor({ size, y = 0.9 }: { size: number; y?: number }) {
  const id = useSvgId();
  const c = size / 2;
  return (
    <Svg width={size} height={size} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <RadialGradient id={`${id}a`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#020205" stopOpacity={0.85} />
          <Stop offset="1" stopColor="#020205" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id={`${id}b`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={dm.violet} stopOpacity={0.55} />
          <Stop offset="1" stopColor={dm.violet} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={c} cy={size * y} rx={size * 0.3} ry={size * 0.045} fill={`url(#${id}a)`} />
      <Ellipse cx={c} cy={size * y} rx={size * 0.18} ry={size * 0.022} fill={`url(#${id}b)`} />
    </Svg>
  );
}

// Ombre portée. Le sol est vu en perspective rasante (SIN_A : sinus de l'angle de vue) ; la lumière vient d'en haut à
// gauche, du côté des reflets : chaque point projette son ombre vers la droite, d'autant plus qu'il est haut (LIGHT).
const SIN_A = 0.16;
const COS_A = Math.sqrt(1 - SIN_A * SIN_A);
const LIGHT = 0.25;
const SHADOW = '#030307';
/** Le verre laisse passer une partie de la lumière : son ombre est plus claire que celle du chrome. */
const SHADOW_OPACITY = { chrome: 0.4, glass: 0.16, disc: 0 };
/** Aplatissement de l'ellipse dessinée : la transformation n'a plus qu'à l'ajuster, sans grossir l'image. */
const FLAT = 0.25;

/**
 * Ombre portée d'une orbe : celle de la sphère de verre (plus claire au centre, où la lumière traverse le verre) et
 * celle de chaque anneau, projetée sur le sol depuis sa pose réelle. Les ombres suivent l'entrée et l'alignement des
 * anneaux ; elles restent au sol quand l'orbe flotte (plus nettes quand elle descend) et s'effacent quand `lift`
 * l'emporte.
 */
export function OrbShadow({
  size,
  y,
  sphere,
  rings,
  clock,
  enter,
  pose,
  lift,
}: {
  size: number;
  /** Ligne du sol, en fraction de la taille. */
  y: number;
  /** Rayon de la sphère, en fraction de la taille. */
  sphere: number;
  rings: RingSpec[];
  clock: Clock;
  enter: SharedValue<number>;
  pose: SharedValue<number>;
  /** 0 → 1 : l'orbe quitte le sol. */
  lift?: SharedValue<number>;
}) {
  const id = useSvgId();
  // Hauteur du centre de l'orbe au-dessus du sol : l'ombre glisse d'autant vers la droite.
  const shift = (LIGHT * (y - 0.5)) / COS_A;
  const R = sphere * size * 1.12;
  const style = useAnimatedStyle(() => {
    const f = floatAt(clock.value);
    const low = f / FLOAT;
    const on = interpolate(enter.value, [0.3, 1], [0, 1], Extrapolation.CLAMP);
    const grounded = lift ? interpolate(lift.value, [0, 0.35], [1, 0], Extrapolation.CLAMP) : 1;
    return {
      opacity: on * grounded * (0.9 + 0.1 * low),
      transform: [{ translateY: -f * size }, { scale: 1 - 0.04 * low }],
    };
  });
  return (
    // Vue centrée sur l'ombre : les mises à l'échelle partent de son centre.
    <Animated.View pointerEvents="none" style={[square(size), { left: shift * size, top: (y - 0.5) * size }, style]}>
      {rings.map((ring, i) => (ring.material === 'disc' ? null : <RingShadow key={i} ring={ring} size={size} pose={pose} />))}
      <Svg
        width={2 * R}
        height={2 * R * SIN_A}
        style={{ position: 'absolute', left: size / 2 - R, top: size / 2 - R * SIN_A }}
      >
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={SHADOW} stopOpacity={0.4} />
            <Stop offset="0.62" stopColor={SHADOW} stopOpacity={0.72} />
            <Stop offset="1" stopColor={SHADOW} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={R} cy={R * SIN_A} rx={R} ry={R * SIN_A} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

/**
 * Ombre d'un anneau : son cercle projeté sur le sol. L'image d'un cercle par cette projection est une ellipse ; la
 * matrice 2 × 2 de la projection, décomposée (SVD), donne sa rotation et ses deux axes.
 */
function RingShadow({ ring, size, pose }: { ring: RingSpec; size: number; pose: SharedValue<number> }) {
  const id = useSvgId();
  const r = ring.radius * size;
  const w = ring.width * size;
  // Pénombre : les anneaux flottent haut au-dessus du sol, leur ombre est floue.
  const soft = size * 0.035;
  const R = r + w / 2 + soft;
  const alpha = SHADOW_OPACITY[ring.material];
  const style = useAnimatedStyle(() => {
    const { tilt, squash: k, radius } = ringPose(ring, pose.value);
    const t = (tilt * Math.PI) / 180;
    const sin = Math.sin(t);
    const cos = Math.cos(t);
    const kz = Math.sqrt(1 - k * k);
    // Un point du cercle, cos φ · u + sin φ · v (u, v : axes du plan de l'anneau), tombe au sol en [a b ; c d] · (cos φ, sin φ).
    const a = cos - LIGHT * COS_A * sin;
    const b = -k * sin - LIGHT * COS_A * k * cos + LIGHT * SIN_A * kz;
    const c = SIN_A * SIN_A * sin;
    const d = SIN_A * (SIN_A * k * cos + COS_A * kz);
    const e = (a + d) / 2;
    const f = (a - d) / 2;
    const g = (c + b) / 2;
    const h = (c - b) / 2;
    const q = Math.hypot(e, h);
    const p = Math.hypot(f, g);
    const s = radius / ring.radius;
    return {
      transform: [
        { rotate: `${((Math.atan2(h, e) + Math.atan2(g, f)) * 90) / Math.PI}deg` },
        { scaleX: s * (q + p) },
        { scaleY: (s * Math.abs(q - p)) / FLAT },
      ],
    };
  });
  return (
    <Animated.View
      style={[{ position: 'absolute', left: size / 2 - R, top: size / 2 - R * FLAT, width: 2 * R, height: 2 * R * FLAT }, style]}
    >
      <Svg width={2 * R} height={2 * R * FLAT}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset={(r - w / 2 - soft) / R} stopColor={SHADOW} stopOpacity={0} />
            <Stop offset={(r - w / 2) / R} stopColor={SHADOW} stopOpacity={alpha} />
            <Stop offset={(r + w / 2) / R} stopColor={SHADOW} stopOpacity={alpha} />
            <Stop offset={1} stopColor={SHADOW} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={R} cy={R * FLAT} rx={R} ry={R * FLAT} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

/** Une particule : position (fractions), diamètre (pt), fréquence entière, phase. */
export type Seed = { x: number; y: number; s: number; k: number; p: number };

export function Particles({ size, clock, seeds }: { size: number; clock: Clock; seeds: Seed[] }) {
  return (
    <>
      {seeds.map((seed, i) => (
        <Particle key={i} seed={seed} size={size} clock={clock} />
      ))}
    </>
  );
}

function Particle({ seed, size, clock }: { seed: Seed; size: number; clock: Clock }) {
  const style = useAnimatedStyle(() => {
    const a = TAU * (clock.value * seed.k + seed.p);
    return { opacity: 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(a)), transform: [{ translateY: Math.sin(a) * size * 0.025 }] };
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          left: seed.x * size,
          top: seed.y * size,
          width: seed.s,
          height: seed.s,
          borderRadius: seed.s / 2,
          backgroundColor: '#F3F0FF',
          boxShadow: `0 0 ${seed.s * 3}px rgba(185,171,255,0.9)`,
        },
        style,
      ]}
    />
  );
}
