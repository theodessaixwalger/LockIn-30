import { useEffect } from 'react';
import Animated, { useDerivedValue, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import {
  Aura,
  GlassSphere,
  OrbShadow,
  OrbitSystem,
  Particles,
  ringPose,
  useAlignment,
  useSculpture,
  type Clock,
  type RingSpec,
  type Seed,
} from './orbit';

// L'orbe alignée (écran 06) : tous les anneaux dans un même plan, chacun à son rayon.
const TILT = -14;
const aligned = (radius: number) => ({ tilt: TILT, squash: 0.3, radius });

const DISCIPLINE_RINGS: RingSpec[] = [
  // Élément courbe secondaire : un anneau de chrome fin, entier, sur une orbite très inclinée.
  { radius: 0.3, width: 0.03, material: 'chrome', tilt: 64, squash: 0.5, turns: 1, bead: { size: 0.028, turns: 3, phase: 0.15 }, from: { tilt: 90, squash: 0.2 }, to: aligned(0.455) },
  // Anneau principal, épais, en chrome : assez large pour que le reflet du métal se lise.
  { radius: 0.37, width: 0.06, material: 'chrome', tilt: -17, squash: 0.33, turns: 2, bead: { size: 0.038, turns: 4, phase: 0.6 }, from: { tilt: -46, squash: 0.1 }, to: aligned(0.33) },
  // Anneau fin translucide, sens inverse.
  { radius: 0.445, width: 0.014, material: 'glass', tilt: 11, squash: 0.29, turns: -3, bead: { size: 0.026, turns: -5, phase: 0.35 }, from: { tilt: 34, squash: 0.06 }, to: aligned(0.395) },
];

const DISCIPLINE_PARTICLES: Seed[] = [
  { x: 0.14, y: 0.27, s: 3, k: 7, p: 0.1 },
  { x: 0.83, y: 0.2, s: 2, k: 9, p: 0.4 },
  { x: 0.91, y: 0.63, s: 2.5, k: 6, p: 0.7 },
  { x: 0.1, y: 0.7, s: 2, k: 8, p: 0.25 },
  { x: 0.68, y: 0.9, s: 1.5, k: 10, p: 0.55 },
  { x: 0.35, y: 0.08, s: 1.5, k: 11, p: 0.85 },
];

/**
 * DisciplineOrb : le début d'une transformation. Sphère de verre à cœur violet, anneau de chrome épais, anneau
 * translucide plus fin, anneau de chrome secondaire, billes en orbite, reflets, ombre portée, halo et particules.
 * La même orbe sert de l'accueil à l'écran 05 : `progress` aligne ses anneaux (0 : accueil, 1 : comme l'orbe finale),
 * `lift` l'enlève du sol, `clock` la fait tourner avec la TransformationOrb qui prend sa suite.
 */
export function DisciplineOrb({
  size,
  lit = false,
  progress = 0,
  lift,
  clock: shared,
}: {
  size: number;
  lit?: boolean;
  progress?: number;
  lift?: SharedValue<number>;
  clock?: Clock;
}) {
  const { clock, enter, style } = useSculpture(size, 0, shared);
  const align = useAlignment(progress);
  // Entrée (0 → 1 : les anneaux rejoignent leur place), puis alignement (1 → 2).
  const pose = useDerivedValue(() => enter.value + align.value);
  const glow = useSharedValue(0);
  useEffect(() => {
    glow.value = withTiming(lit ? 1 : 0, { duration: 320 });
  }, [lit, glow]);

  return (
    <Animated.View
      style={[{ width: size, height: size }, style]}
      accessible
      role="img"
      accessibilityLabel="Sphère de verre lumineuse entourée d'anneaux de chrome"
    >
      <Aura size={size} enter={enter} lit={glow} />
      <OrbShadow size={size} y={0.86} sphere={0.2} rings={DISCIPLINE_RINGS} clock={clock} enter={enter} pose={pose} lift={lift} />
      <OrbitSystem size={size} rings={DISCIPLINE_RINGS} clock={clock} enter={enter} pose={pose}>
        <GlassSphere size={size} r={0.2} clock={clock} enter={enter} lit={glow} />
      </OrbitSystem>
      <Particles size={size} clock={clock} seeds={DISCIPLINE_PARTICLES} />
    </Animated.View>
  );
}

// L'orbe finale prend la suite de l'orbe d'accueil, en vol : chaque anneau part de la place (inclinaison, perspective,
// rayon) qu'il occupe dans le filigrane de l'écran 05, sa bille au même point de son orbite (même tours, même phase),
// puis tous les plans s'alignent : la discipline construite. Le plan de verre est le seul élément nouveau.
const [SECONDARY, MAIN, GLASS] = DISCIPLINE_RINGS;
/** Pose de la DisciplineOrb à l'écran 05 : entrée faite (1), anneaux alignés aux trois quarts (progress ¾). */
const WATERMARK = 1 + 3 / 4;
const start = (ring: RingSpec) => ringPose(ring, WATERMARK);
const TRANSFORMATION_RINGS: RingSpec[] = [
  { ...aligned(0.29), width: 0.0, material: 'disc', turns: 0, from: { tilt: 20, squash: 0.05 } },
  { ...aligned(0.33), width: 0.046, material: 'chrome', turns: 2, bright: true, bead: { size: 0.034, turns: 4, phase: 0.6 }, from: start(MAIN) },
  { ...aligned(0.395), width: 0.011, material: 'glass', turns: -3, bead: { size: 0.024, turns: -5, phase: 0.35 }, from: start(GLASS) },
  { ...aligned(0.455), width: 0.024, material: 'chrome', turns: 1, bright: true, bead: { size: 0.03, turns: 3, phase: 0.15 }, from: start(SECONDARY) },
];

const TRANSFORMATION_PARTICLES: Seed[] = [
  { x: 0.12, y: 0.32, s: 2.5, k: 7, p: 0.15 },
  { x: 0.86, y: 0.3, s: 2.5, k: 7, p: 0.65 },
  { x: 0.2, y: 0.78, s: 2, k: 9, p: 0.4 },
  { x: 0.78, y: 0.8, s: 2, k: 9, p: 0.9 },
  { x: 0.5, y: 0.06, s: 1.5, k: 11, p: 0.3 },
];

/**
 * TransformationOrb : l'évolution de l'orbe d'accueil, qui la relaie en vol entre les écrans 05 et 06 (même horloge,
 * `clock`). Elle part de la pose du filigrane ; `aligned` aligne ses anneaux et ouvre le plan de verre après `delay` ms,
 * sinon ils y reviennent aussitôt. Cœur plus lumineux, chrome plus contrasté, composition symétrique.
 */
export function TransformationOrb({
  size,
  aligned,
  delay = 0,
  lift,
  clock: shared,
}: {
  size: number;
  aligned: boolean;
  delay?: number;
  lift?: SharedValue<number>;
  clock?: Clock;
}) {
  const { clock, enter, style } = useSculpture(size, 0, shared);
  const align = useAlignment(aligned ? 1 : 0, aligned ? delay : 0);
  return (
    <Animated.View
      style={[{ width: size, height: size }, style]}
      accessible
      role="img"
      accessibilityLabel="Sphère lumineuse entourée d'anneaux de chrome alignés"
    >
      {/* Halo contenu : plus large, il noierait l'orbe dans le violet au lieu de la mettre en valeur. */}
      <Aura size={size} scale={1.15} opacity={0.5} enter={enter} />
      <OrbShadow size={size} y={0.88} sphere={0.19} rings={TRANSFORMATION_RINGS} clock={clock} enter={enter} pose={align} lift={lift} />
      <OrbitSystem size={size} rings={TRANSFORMATION_RINGS} clock={clock} enter={enter} pose={align}>
        <GlassSphere size={size} r={0.19} clock={clock} enter={enter} strength={1.18} />
      </OrbitSystem>
      <Particles size={size} clock={clock} seeds={TRANSFORMATION_PARTICLES} />
    </Animated.View>
  );
}
