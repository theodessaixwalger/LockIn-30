import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedScrollHandler, useReducedMotion, type SharedValue } from 'react-native-reanimated';
import { DaymarkCTA } from '@/components/daymark/cta';
import { GlassSurface } from '@/components/daymark/glass';
import { FocusPillar, PriorityObjects, ReflectionLoop } from '@/components/daymark/illustrations/method';
import { haptic, Reveal } from '@/components/daymark/motion';
import { summarize, type OnboardingAnswers } from '@/services/onboardingService';
import { dm, gutter, radius, space, type } from '@/theme/daymark';
import { Footer, OrbPlace, type OrbSlot } from './layout';

const PILLARS = [
  {
    number: '03',
    label: 'PRIORITIES',
    title: 'Tes 3 priorités',
    description: 'Concentre ton énergie sur ce qui compte vraiment.',
    Object: PriorityObjects,
  },
  {
    number: '01',
    label: 'FOCUS',
    title: 'Ton moment de focus',
    description: 'Accorde toute ton attention à une chose à la fois.',
    Object: FocusPillar,
  },
  {
    number: '01',
    label: 'REVIEW',
    title: 'Ton bilan quotidien',
    description: 'Apprends de chaque journée pour progresser demain.',
    Object: ReflectionLoop,
  },
];

// Séquence d'entrée (ms) : titre ; l'orbe, pendant ce temps, descend du filigrane (750 ms) puis s'aligne
// (app/onboarding.tsx) ; objets de la méthode, récapitulatif, CTA actif.
const AT = { headline: 100, statement: 700, method: 900, summary: 1300, cta: 1700 };

/**
 * 06 — Ton engagement : récapitulatif des vraies réponses et méthode 3 + 1 + 1, puis entrée dans DAYMARK. L'orbe finale
 * est celle du parcours, dessinée sous l'écran : il lui réserve sa place (`onOrbLayout`) et lui transmet son défilement
 * (`scroll`) pour qu'elle bouge avec le contenu.
 */
export function CompletionStep({
  answers,
  error,
  onComplete,
  onOrbLayout,
  scroll,
}: {
  answers: OnboardingAnswers;
  error: string | null;
  /** Vrai si l'enregistrement final a réussi. */
  onComplete(): boolean;
  onOrbLayout(slot: OrbSlot): void;
  scroll: SharedValue<number>;
}) {
  const { width } = useWindowDimensions();
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(reduced);
  const summary = summarize(answers);
  const orb = Math.min(width - 2 * gutter, 250);
  const onScroll = useAnimatedScrollHandler((e) => {
    scroll.value = e.contentOffset.y;
  });

  // Le contenu s'ouvre en haut : l'orbe ne doit pas reprendre le défilement d'une visite précédente.
  useEffect(() => {
    scroll.value = 0;
  }, [scroll]);

  useEffect(() => {
    if (ready) return;
    const timer = setTimeout(() => setReady(true), AT.cta);
    return () => clearTimeout(timer);
  }, [ready]);

  const finish = () => (onComplete() ? haptic.success() : haptic.warn());

  const rows = [
    ['OBJECTIF', summary.goal],
    ['OBSTACLES', summary.obstacles],
    ['TEMPS DISPONIBLE', summary.minutes],
    ['PLANIFICATION', summary.planning],
  ];

  return (
    <View style={styles.root} testID="onboarding-completion">
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.intro}>
          <Reveal index={0} delay={AT.headline}>
            <Text style={type.eyebrow}>YOUR JOURNEY STARTS NOW</Text>
          </Reveal>
          <Reveal index={1} delay={AT.headline}>
            <Text style={type.displayMedium} role="heading" maxFontSizeMultiplier={1.25}>
              {/* U+2060 : pas de retour à la ligne au trait d'union de « toi-même ». */}
              {'Prêt à construire une meilleure version de toi-⁠même ?'}
            </Text>
          </Reveal>
          <Reveal index={2} delay={AT.headline}>
            <Text style={styles.statement}>Every day is a new opportunity.</Text>
          </Reveal>
        </View>

        <OrbPlace
          style={[styles.orb, { height: orb }]}
          label="Sphère lumineuse entourée d'anneaux de chrome alignés"
          onPlace={onOrbLayout}
        />

        <Reveal delay={AT.statement}>
          <Text style={[type.body, styles.center]}>Une méthode simple. Un engagement quotidien. Une progression durable.</Text>
        </Reveal>

        <View style={styles.method}>
          <Reveal delay={AT.method}>
            <Text style={[type.eyebrow, styles.muted]}>LA MÉTHODE 3 + 1 + 1</Text>
          </Reveal>
          {PILLARS.map(({ Object, ...pillar }, i) => (
            <Reveal key={pillar.label} delay={AT.method + 110 * i}>
              <View style={[styles.pillar, i > 0 && styles.divider]} accessible accessibilityLabel={`${pillar.title}. ${pillar.description}`}>
                <Object size={84} delay={AT.method + 110 * i} />
                <View style={styles.pillarText}>
                  <Text style={styles.pillarLabel}>
                    <Text style={styles.pillarNumber}>{pillar.number}</Text>
                    {'  '}
                    {pillar.label}
                  </Text>
                  <Text style={type.heading}>{pillar.title}</Text>
                  <Text style={type.caption}>{pillar.description}</Text>
                </View>
              </View>
            </Reveal>
          ))}
        </View>

        <Reveal delay={AT.summary}>
          <GlassSurface style={styles.summary}>
            <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.summaryLight]} />
            <Text style={type.eyebrow}>TON POINT DE DÉPART</Text>
            <View style={styles.grid}>
              {rows.map(([label, value]) => (
                <View key={label} style={styles.cell} accessible accessibilityLabel={`${label} : ${value}`}>
                  <Text style={styles.cellLabel}>{label}</Text>
                  <Text style={styles.cellValue} maxFontSizeMultiplier={1.4}>
                    {value}
                  </Text>
                </View>
              ))}
            </View>
          </GlassSurface>
        </Reveal>
      </Animated.ScrollView>

      <Footer error={error} fade>
        <DaymarkCTA label="Construire ma discipline" disabled={!ready} feedback="none" onPress={finish} testID="onboarding-finish" />
      </Footer>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: gutter, paddingTop: space.xl, paddingBottom: space.xxl, gap: space.xl },
  intro: { gap: space.sm },
  statement: { ...type.heading, fontSize: 16, color: dm.lavender },
  orb: { marginVertical: -space.md },
  center: { textAlign: 'center' },
  muted: { color: dm.textMuted },
  method: { gap: space.sm },
  pillar: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.xs },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(255,255,255,0.09)' },
  pillarText: { flex: 1, gap: 3 },
  pillarLabel: { ...type.eyebrow, fontSize: 10, color: dm.textMuted },
  pillarNumber: { color: dm.violet },
  summary: { padding: space.lg, gap: space.md, borderRadius: radius.lg },
  summaryLight: {
    borderRadius: radius.lg,
    backgroundImage: 'radial-gradient(circle at 100% 0%, rgba(151,133,255,0.18) 0%, rgba(151,133,255,0) 60%)',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space.md },
  cell: { width: '50%', paddingRight: space.sm, gap: 4 },
  cellLabel: { ...type.eyebrow, fontSize: 10, letterSpacing: 1.8, color: dm.textMuted },
  cellValue: { ...type.heading, fontSize: 15, lineHeight: 20 },
});
