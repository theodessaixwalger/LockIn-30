import { StyleSheet, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { dm } from '@/theme/daymark';
import { useSvgId } from '../motion';
import {
  arcBand,
  CHROME,
  ChromeBall,
  CoreGlow,
  Floor,
  OrbitSystem,
  TAU,
  square,
  useSculpture,
  type Clock,
  type RingSpec,
} from './orbit';

/*
 * Les trois objets de la méthode 3 + 1 + 1 : même matière (chrome, verre, lumière violette), trois formes distinctes.
 * `delay` les fait apparaître l'un après l'autre.
 */

const PLATES = [
  { y: 0.68, edge: 0.45, face: ['#3A3652', '#1C1B27', '#121119'] },
  { y: 0.5, edge: 0.7, face: ['#48435F', '#22202F', '#15141D'] },
  { y: 0.32, edge: 1, face: ['#5C5778', '#2A283D', '#17161F'] },
] as const;

/** 03 PRIORITÉS : trois plaques arrondies empilées en perspective, bords éclairés de violet. */
export function PriorityObjects({ size, delay = 0 }: { size: number; delay?: number }) {
  const { clock, enter, style } = useSculpture(size, delay);
  return (
    <Animated.View style={[{ width: size, height: size }, style]}>
      <Floor size={size} y={0.9} />
      {PLATES.map((plate, i) => (
        <Plate key={i} index={i} plate={plate} size={size} clock={clock} enter={enter} />
      ))}
    </Animated.View>
  );
}

function Plate({
  index,
  plate,
  size,
  clock,
  enter,
}: {
  index: number;
  plate: (typeof PLATES)[number];
  size: number;
  clock: Clock;
  enter: SharedValue<number>;
}) {
  const id = useSvgId();
  const c = size / 2;
  const a = size * 0.27;
  const thickness = size * 0.05;
  const cy = plate.y * size;
  // Les plaques se posent l'une après l'autre, de la plus basse à la plus haute, puis respirent à peine.
  const style = useAnimatedStyle(() => {
    const t = interpolate(enter.value, [index * 0.2, 0.5 + index * 0.2], [0, 1], Extrapolation.CLAMP);
    return {
      opacity: t,
      transform: [{ translateY: (1 - t) * -size * 0.12 + Math.sin(TAU * clock.value * 12) * (index - 1) * size * 0.018 }],
    };
  });
  const iso = (y: number) => `translate(${c} ${y}) scale(1 0.56) rotate(45)`;

  return (
    <Animated.View style={[square(size), style]}>
      <Svg width={size} height={size}>
        <Defs>
          <LinearGradient id={`${id}f`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={plate.face[0]} />
            <Stop offset="0.55" stopColor={plate.face[1]} />
            <Stop offset="1" stopColor={plate.face[2]} />
          </LinearGradient>
          {/* Tranche en métal : de droite à gauche à l'écran, arête avant éclairée de violet au milieu. */}
          <LinearGradient id={`${id}s`} x1="1" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#14121E" />
            <Stop offset="0.3" stopColor="#6F66A8" />
            <Stop offset="0.46" stopColor="#0E0C18" />
            <Stop offset="0.5" stopColor={dm.lavender} />
            <Stop offset="0.56" stopColor="#1C1A2A" />
            <Stop offset="0.82" stopColor="#4A4566" />
            <Stop offset="1" stopColor="#14121E" />
          </LinearGradient>
          {/* Reflet net en travers de la face : du métal poli plutôt qu'une plaque mate. */}
          <LinearGradient id={`${id}g`} x1="0" y1="1" x2="1" y2="0">
            <Stop offset="0.3" stopColor="#FFFFFF" stopOpacity={0} />
            <Stop offset="0.4" stopColor="#FFFFFF" stopOpacity={0.2} />
            <Stop offset="0.47" stopColor="#FFFFFF" stopOpacity={0.05} />
            <Stop offset="0.56" stopColor="#FFFFFF" stopOpacity={0} />
          </LinearGradient>
          <LinearGradient id={`${id}e`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.55 * plate.edge} />
            <Stop offset="0.45" stopColor={dm.violet} stopOpacity={0.15 * plate.edge} />
            <Stop offset="1" stopColor={dm.lavender} stopOpacity={plate.edge} />
          </LinearGradient>
          <LinearGradient id={`${id}h`} x1="0" y1="0" x2="0.6" y2="0.6">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.22} />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
          </LinearGradient>
        </Defs>
        {/* Épaisseur : la même forme, décalée vers le bas et plus sombre. */}
        <G transform={iso(cy + thickness)}>
          <Rect x={-a} y={-a} width={2 * a} height={2 * a} rx={a * 0.32} fill={`url(#${id}s)`} />
        </G>
        <G transform={iso(cy)}>
          <Rect x={-a} y={-a} width={2 * a} height={2 * a} rx={a * 0.32} fill={`url(#${id}f)`} />
          <Rect x={-a} y={-a} width={2 * a} height={2 * a} rx={a * 0.32} fill={`url(#${id}h)`} />
          <Rect x={-a} y={-a} width={2 * a} height={2 * a} rx={a * 0.32} fill={`url(#${id}g)`} />
          <Rect
            x={-a + 0.6}
            y={-a + 0.6}
            width={2 * a - 1.2}
            height={2 * a - 1.2}
            rx={a * 0.32}
            fill="none"
            stroke={`url(#${id}e)`}
            strokeWidth={1.4}
          />
        </G>
      </Svg>
    </Animated.View>
  );
}

const FOCUS_RING: RingSpec[] = [
  { radius: 0.43, width: 0.048, material: 'chrome', tilt: -20, squash: 0.3, turns: 3, from: { tilt: -64, squash: 0.08 } },
];

/**
 * 01 FOCUS : noyau de chrome circulaire, centre violet lumineux, enveloppe de verre, un anneau orbital. La lueur
 * reste dans le trou du tore : le chrome domine, la lumière vient de l'intérieur.
 */
export function FocusPillar({ size, delay = 0 }: { size: number; delay?: number }) {
  const { clock, enter, style } = useSculpture(size, delay);
  const glow = useAnimatedStyle(() => ({
    opacity: interpolate(enter.value, [0.3, 1], [0, 1], Extrapolation.CLAMP),
    transform: [{ scale: 0.95 + 0.06 * Math.sin(TAU * clock.value * 24) }],
  }));
  const g = size * 0.3;
  return (
    <Animated.View style={[{ width: size, height: size }, style]}>
      <Floor size={size} y={0.9} />
      <OrbitSystem size={size} rings={FOCUS_RING} clock={clock} enter={enter}>
        <FocusShell size={size} />
        <Animated.View style={[{ position: 'absolute', left: (size - g) / 2, top: (size - g) / 2 }, glow]}>
          <CoreGlow size={g} />
        </Animated.View>
        <FocusTorus size={size} />
      </OrbitSystem>
    </Animated.View>
  );
}

/** Coque de verre : centre transparent, bande sombre près du bord, bord éclairé. */
function FocusShell({ size }: { size: number }) {
  const id = useSvgId();
  const c = size / 2;
  return (
    <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
      <Defs>
        <RadialGradient id={`${id}g`} cx="50%" cy="50%" r="50%" fx="40%" fy="34%">
          <Stop offset="0" stopColor={dm.lavender} stopOpacity={0.04} />
          <Stop offset="0.72" stopColor="#0B0918" stopOpacity={0.4} />
          <Stop offset="0.9" stopColor="#2E2770" stopOpacity={0.35} />
          <Stop offset="1" stopColor="#ECE8FF" stopOpacity={0.7} />
        </RadialGradient>
      </Defs>
      <Circle cx={c} cy={c} r={size * 0.3} fill={`url(#${id}g)`} />
    </Svg>
  );
}

/** Tore de chrome (le noyau), ses arêtes et ses éclats, puis le liseré et le reflet de fenêtre de la coque. */
function FocusTorus({ size }: { size: number }) {
  const id = useSvgId();
  const c = size / 2;
  const t = size * 0.155;
  return (
    <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="1">
          {CHROME.map(([offset, color]) => (
            <Stop key={offset} offset={offset} stopColor={color} />
          ))}
        </LinearGradient>
        <LinearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.95} />
          <Stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0.1} />
          <Stop offset="1" stopColor={dm.lavender} stopOpacity={0.8} />
        </LinearGradient>
        <LinearGradient id={`${id}w`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.9} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0.1} />
        </LinearGradient>
        <RadialGradient id={`${id}s`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={c} cy={c} r={t} stroke={`url(#${id}m)`} strokeWidth={size * 0.1} fill="none" />
      <Circle cx={c} cy={c} r={size * 0.108} stroke="#05060A" strokeOpacity={0.6} strokeWidth={size * 0.012} fill="none" />
      <Circle cx={c} cy={c} r={size * 0.203} stroke="#05060A" strokeOpacity={0.45} strokeWidth={size * 0.008} fill="none" />
      <Circle cx={c + t * Math.cos(3.9)} cy={c + t * Math.sin(3.9)} r={size * 0.05} fill={`url(#${id}s)`} />
      <Circle cx={c + t * Math.cos(0.75)} cy={c + t * Math.sin(0.75)} r={size * 0.03} fill={`url(#${id}s)`} opacity={0.7} />
      <Circle cx={c} cy={c} r={size * 0.3 - 0.6} stroke={`url(#${id}r)`} strokeWidth={1.2} fill="none" />
      <Path d={arcBand(c, size * 0.235, size * 0.285, 200, 248)} fill={`url(#${id}w)`} opacity={0.55} />
    </Svg>
  );
}

const LOOP_RINGS: RingSpec[] = [
  { radius: 0.37, width: 0.062, material: 'chrome', tilt: 38, squash: 0.44, turns: 2, from: { tilt: 0, squash: 0.1 } },
  { radius: 0.37, width: 0.042, material: 'glass', tilt: -38, squash: 0.44, turns: -2, from: { tilt: 0, squash: 0.1 } },
];

/** 01 BILAN : deux boucles entrelacées, chrome et verre, autour d'une bille de chrome qui reflète une lueur violette. */
export function ReflectionLoop({ size, delay = 0 }: { size: number; delay?: number }) {
  const { clock, enter, style } = useSculpture(size, delay);
  const glow = useAnimatedStyle(() => ({
    opacity: interpolate(enter.value, [0.4, 1], [0, 0.9], Extrapolation.CLAMP),
    transform: [{ scale: 0.92 + 0.08 * Math.sin(TAU * clock.value * 20) }],
  }));
  const g = size * 0.42;
  const b = size * 0.2;
  return (
    <Animated.View style={[{ width: size, height: size }, style]}>
      <Floor size={size} y={0.9} />
      <OrbitSystem size={size} rings={LOOP_RINGS} clock={clock} enter={enter}>
        <View style={{ position: 'absolute', left: (size - g) / 2, top: (size - g) / 2 }}>
          <Animated.View style={glow}>
            <CoreGlow size={g} />
          </Animated.View>
        </View>
        <View style={{ position: 'absolute', left: (size - b) / 2, top: (size - b) / 2 }}>
          <ChromeBall size={b} />
        </View>
      </OrbitSystem>
    </Animated.View>
  );
}
