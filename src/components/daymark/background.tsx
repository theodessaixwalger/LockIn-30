import { useEffect } from 'react';
import { StyleSheet, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { dm, motion } from '@/theme/daymark';
import { useSvgId } from './motion';

/** AmbientGlow : lumière diffuse, un dégradé radial à décroissance gaussienne dont le bord s'éteint complètement. */
export function AmbientGlow({ color, size, style }: { color: string; size: number; style?: StyleProp<ViewStyle> }) {
  const id = useSvgId();
  return (
    <Svg width={size} height={size} style={style} pointerEvents="none">
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={color} stopOpacity={1} />
          <Stop offset="0.3" stopColor={color} stopOpacity={0.64} />
          <Stop offset="0.6" stopColor={color} stopOpacity={0.2} />
          <Stop offset="0.82" stopColor={color} stopOpacity={0.05} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#${id})`} />
    </Svg>
  );
}

export type BackgroundVariant =
  | 'welcome'
  | 'selection'
  | 'obstacles'
  | 'commitment'
  | 'rhythm'
  | 'completion'
  | 'today'
  | 'progress'
  | 'focus'
  | 'journal'
  | 'rescue';
export type RhythmTone = 'morning' | 'afternoon' | 'evening';

/** Une source : centre (fractions de l'écran), diamètre (fraction de la largeur), intensité. */
type Light = { x: number; y: number; d: number; o: number };
/** Violet, bleu-violet, lavande froide, blanc neutre. */
type Scene = [Light, Light, Light, Light];
const COLORS = [dm.violet, dm.blue, dm.lavender, '#FFFFFF'];

// Même décor partout ; seule la place des lumières change d'un écran à l'autre (Style.md §9, couche 4).
const SCENES: Record<BackgroundVariant | `rhythm-${RhythmTone}`, Scene> = {
  welcome: [
    { x: 0.5, y: 0.5, d: 1.7, o: 0.4 },
    { x: 0.95, y: 0.16, d: 1.3, o: 0.26 },
    { x: 0.05, y: 0.86, d: 1.2, o: 0.12 },
    { x: 0.5, y: -0.06, d: 1.4, o: 0.06 },
  ],
  // Écrans 02 à 05 : des lumières plus larges, jusque dans le bas de l'écran ; aucune zone ne retombe au noir.
  selection: [
    { x: 0.2, y: 0.16, d: 1.7, o: 0.34 },
    { x: 0.98, y: 0.5, d: 1.6, o: 0.2 },
    { x: 0.3, y: 0.88, d: 2.0, o: 0.2 },
    { x: 0.6, y: 0.02, d: 1.6, o: 0.07 },
  ],
  // Atmosphère plus neutre : le blanc diffus domine, le violet reste en touches.
  obstacles: [
    { x: 0.86, y: 0.2, d: 1.6, o: 0.2 },
    { x: 0.02, y: 0.6, d: 1.6, o: 0.15 },
    { x: 0.5, y: 0.92, d: 1.9, o: 0.16 },
    { x: 0.3, y: 0.06, d: 1.9, o: 0.1 },
  ],
  commitment: [
    { x: 0.5, y: 0.56, d: 1.6, o: 0.4 },
    { x: 0.1, y: 0.18, d: 1.5, o: 0.18 },
    { x: 0.92, y: 0.86, d: 1.5, o: 0.15 },
    { x: 0.5, y: -0.02, d: 1.5, o: 0.07 },
  ],
  rhythm: [
    { x: 0.7, y: 0.18, d: 1.6, o: 0.26 },
    { x: 0.1, y: 0.72, d: 1.6, o: 0.17 },
    { x: 0.45, y: 0.9, d: 2.0, o: 0.18 },
    { x: 0.6, y: -0.02, d: 1.5, o: 0.07 },
  ],
  // Matin : lavande froide et blanc ; après-midi : violet plus lumineux ; soir : halo bleu-violet assourdi.
  'rhythm-morning': [
    { x: 0.62, y: 0.2, d: 1.5, o: 0.16 },
    { x: 0.1, y: 0.74, d: 1.5, o: 0.13 },
    { x: 0.76, y: 0.12, d: 1.6, o: 0.32 },
    { x: 0.5, y: 0.9, d: 1.9, o: 0.12 },
  ],
  'rhythm-afternoon': [
    { x: 0.55, y: 0.26, d: 1.8, o: 0.42 },
    { x: 0.95, y: 0.62, d: 1.5, o: 0.18 },
    { x: 0.25, y: 0.9, d: 1.9, o: 0.18 },
    { x: 0.5, y: -0.02, d: 1.5, o: 0.07 },
  ],
  'rhythm-evening': [
    { x: 0.7, y: 0.55, d: 1.5, o: 0.16 },
    { x: 0.3, y: 0.3, d: 1.8, o: 0.32 },
    { x: 0.5, y: 0.92, d: 1.9, o: 0.15 },
    { x: 0.5, y: -0.04, d: 1.3, o: 0.03 },
  ],
  completion: [
    { x: 0.5, y: 0.38, d: 1.9, o: 0.56 },
    { x: 0.08, y: 0.12, d: 1.2, o: 0.16 },
    { x: 0.92, y: 0.84, d: 1.2, o: 0.14 },
    { x: 0.5, y: 0.3, d: 0.9, o: 0.08 },
  ],
  // Écrans de l'app : même langage, intensité selon le rôle de l'écran (Dashboard.md §2.2).
  // Today : la lumière part du haut à droite, derrière le ProgressCore, et descend en diagonale.
  today: [
    { x: 0.86, y: 0.16, d: 1.5, o: 0.3 },
    { x: 0.04, y: 0.46, d: 1.5, o: 0.13 },
    { x: 0.55, y: 0.9, d: 1.9, o: 0.12 },
    { x: 0.3, y: -0.04, d: 1.5, o: 0.06 },
  ],
  progress: [
    { x: 0.5, y: 0.3, d: 1.6, o: 0.34 },
    { x: 0.96, y: 0.62, d: 1.5, o: 0.13 },
    { x: 0.08, y: 0.84, d: 1.7, o: 0.12 },
    { x: 0.5, y: -0.04, d: 1.4, o: 0.06 },
  ],
  // Focus : une seule source concentrée derrière le noyau, les bords retombent dans le graphite.
  focus: [
    { x: 0.5, y: 0.4, d: 1.45, o: 0.42 },
    { x: 0.5, y: 0.46, d: 0.9, o: 0.1 },
    { x: 0.5, y: 0.96, d: 1.6, o: 0.08 },
    { x: 0.5, y: 0.0, d: 1.2, o: 0.03 },
  ],
  // Journal : plus calme, lavande froide et blanc diffus, le violet en retrait.
  journal: [
    { x: 0.16, y: 0.2, d: 1.5, o: 0.16 },
    { x: 0.94, y: 0.58, d: 1.5, o: 0.1 },
    { x: 0.8, y: 0.14, d: 1.5, o: 0.2 },
    { x: 0.4, y: 0.9, d: 1.8, o: 0.07 },
  ],
  // Rescue : halo violet plus intense, resserré sur le noyau.
  rescue: [
    { x: 0.5, y: 0.36, d: 1.35, o: 0.52 },
    { x: 0.5, y: 0.4, d: 0.8, o: 0.14 },
    { x: 0.2, y: 0.9, d: 1.6, o: 0.1 },
    { x: 0.5, y: -0.02, d: 1.2, o: 0.04 },
  ],
};

/** Toutes les lumières dérivent sur cette période ; chacune à sa phase. */
const DRIFT_MS = 24_000;

/**
 * DaymarkBackground (Style.md §9) : dégradé vertical, quatre lumières radiales très diffuses dont la position glisse
 * d'un écran à l'autre, puis une couche de profondeur (vignettage, reflet, orbites translucides).
 */
export function DaymarkBackground({ variant, tone }: { variant: BackgroundVariant; tone?: RhythmTone }) {
  const { width, height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const drift = useSharedValue(0);
  const scene = SCENES[variant === 'rhythm' && tone ? (`rhythm-${tone}` as const) : variant];

  useEffect(() => {
    if (reduced) return;
    drift.value = withRepeat(withTiming(1, { duration: DRIFT_MS, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(drift);
  }, [reduced, drift]);

  return (
    // overflow : les lumières débordent de l'écran ; sur le web, ce débordement élargirait la page.
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      <Base width={width} height={height} />
      {scene.map((light, i) => (
        <LightSource key={i} light={light} color={COLORS[i]} phase={i / 4} drift={drift} width={width} height={height} />
      ))}
      <Depth width={width} height={height} />
    </View>
  );
}

function LightSource({
  light,
  color,
  phase,
  drift,
  width,
  height,
}: {
  light: Light;
  color: string;
  phase: number;
  drift: SharedValue<number>;
  width: number;
  height: number;
}) {
  const x = useSharedValue(light.x);
  const y = useSharedValue(light.y);
  const d = useSharedValue(light.d);
  const o = useSharedValue(light.o);

  useEffect(() => {
    // Transition lente, pour un changement d'ambiance progressif.
    const timing = { duration: 900, easing: motion.inOut };
    x.value = withTiming(light.x, timing);
    y.value = withTiming(light.y, timing);
    d.value = withTiming(light.d, timing);
    o.value = withTiming(light.o, timing);
  }, [light, x, y, d, o]);

  const style = useAnimatedStyle(() => {
    const a = 2 * Math.PI * (drift.value + phase);
    return {
      opacity: o.value,
      transform: [
        { translateX: (x.value + 0.03 * Math.sin(a)) * width - width / 2 },
        { translateY: (y.value + 0.02 * Math.cos(a)) * height - width / 2 },
        { scale: d.value },
      ],
    };
  });

  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width, height: width }, style]}>
      <AmbientGlow color={color} size={width} />
    </Animated.View>
  );
}

function Base({ width, height }: { width: number; height: number }) {
  const id = useSvgId();
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          {/* Graphite plutôt que noir : les valeurs de Style.md §9, à peine relevées. */}
          <Stop offset="0" stopColor="#090A0F" />
          <Stop offset="0.5" stopColor="#13151E" />
          <Stop offset="1" stopColor="#0D0F16" />
        </LinearGradient>
      </Defs>
      <Rect width={width} height={height} fill={`url(#${id})`} />
    </Svg>
  );
}

/** Profondeur : vignettage, reflet diagonal, ombre atmosphérique en bas, deux orbites à peine visibles. */
function Depth({ width, height }: { width: number; height: number }) {
  const id = useSvgId();
  const cx = width / 2;
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
      <Defs>
        <RadialGradient id={`${id}v`} cx="50%" cy="42%" rx="80%" ry="62%">
          <Stop offset="0.55" stopColor="#000" stopOpacity={0} />
          <Stop offset="1" stopColor="#000" stopOpacity={0.45} />
        </RadialGradient>
        <LinearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0.18" stopColor="#FFFFFF" stopOpacity={0} />
          <Stop offset="0.3" stopColor="#FFFFFF" stopOpacity={0.03} />
          <Stop offset="0.42" stopColor="#FFFFFF" stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0.75" stopColor="#05060A" stopOpacity={0} />
          <Stop offset="1" stopColor="#05060A" stopOpacity={0.3} />
        </LinearGradient>
        <LinearGradient id={`${id}o`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={dm.lavender} stopOpacity={0} />
          <Stop offset="0.5" stopColor={dm.lavender} stopOpacity={0.09} />
          <Stop offset="1" stopColor={dm.lavender} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Ellipse
        cx={cx}
        cy={height * 0.36}
        rx={width * 0.95}
        ry={width * 0.24}
        stroke={`url(#${id}o)`}
        strokeWidth={1}
        fill="none"
        transform={`rotate(-14 ${cx} ${height * 0.36})`}
      />
      <Ellipse
        cx={cx}
        cy={height * 0.7}
        rx={width * 1.1}
        ry={width * 0.3}
        stroke={`url(#${id}o)`}
        strokeWidth={1}
        fill="none"
        transform={`rotate(9 ${cx} ${height * 0.7})`}
      />
      <Rect width={width} height={height} fill={`url(#${id}s)`} />
      <Rect width={width} height={height} fill={`url(#${id}b)`} />
      <Rect width={width} height={height} fill={`url(#${id}v)`} />
    </Svg>
  );
}
