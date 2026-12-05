import type { LucideIcon } from 'lucide-react-native';
import Brain from 'lucide-react-native/icons/brain';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import Repeat from 'lucide-react-native/icons/repeat';
import Smartphone from 'lucide-react-native/icons/smartphone';
import ZapOff from 'lucide-react-native/icons/zap-off';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { DaymarkCTA } from '@/components/daymark/cta';
import { GlassSelectionCard } from '@/components/daymark/glass';
import { haptic, Reveal } from '@/components/daymark/motion';
import { OBSTACLES, selectionCount, toggleObstacle, type Obstacle } from '@/services/onboardingService';
import { dm, motion, radius, space, type } from '@/theme/daymark';
import { StepLayout } from './layout';
import type { StepProps } from './use-onboarding';

const ICONS: Record<Obstacle, LucideIcon> = {
  lack_of_motivation: ZapOff,
  distractions: Brain,
  phone_overuse: Smartphone,
  lack_of_consistency: Repeat,
  poor_organization: CalendarDays,
};

const LIMIT_MESSAGE = 'Tu peux sélectionner 2 obstacles maximum.';

/** 03 — Obstacles : un ou deux choix, jamais de présélection. */
export function ObstaclesStep({ answers, update, next, error }: StepProps) {
  const count = answers.obstacles.length;
  // Compteur de refus : chaque tentative relance l'affichage du message.
  const [refusals, setRefusals] = useState(0);

  useEffect(() => {
    if (!refusals) return;
    const timer = setTimeout(() => setRefusals(0), 2600);
    return () => clearTimeout(timer);
  }, [refusals]);

  const toggle = (value: Obstacle) => {
    const result = toggleObstacle(answers.obstacles, value);
    if (result.rejected) {
      haptic.warn();
      setRefusals((n) => n + 1);
      return;
    }
    setRefusals(0);
    update({ obstacles: result.obstacles });
  };

  const card = (index: number, wide = false) => {
    const obstacle = OBSTACLES[index];
    return (
      <Reveal index={4 + index} style={wide ? undefined : styles.cell}>
        <GlassSelectionCard
          testID={`obstacle-${obstacle.value}`}
          layout={wide ? 'row' : 'tile'}
          multiple
          icon={ICONS[obstacle.value]}
          title={obstacle.title}
          description={obstacle.description}
          selected={answers.obstacles.includes(obstacle.value)}
          onPress={() => toggle(obstacle.value)}
          style={wide ? undefined : styles.cell}
        />
      </Reveal>
    );
  };

  return (
    <StepLayout
      testID="onboarding-obstacles"
      eyebrow="UNDERSTAND YOURSELF"
      title="Qu’est-ce qui te freine aujourd’hui ?"
      description="Identifier ce qui te bloque, c’est déjà faire un premier pas pour avancer."
      error={error}
      notice={
        refusals ? (
          <Animated.View
            entering={FadeIn.duration(motion.small)}
            exiting={FadeOut.duration(motion.small)}
            style={styles.notice}
            role="alert"
            accessibilityLiveRegion="polite"
          >
            <Text style={styles.noticeText}>{LIMIT_MESSAGE}</Text>
          </Animated.View>
        ) : null
      }
      footer={<DaymarkCTA label="Continuer" disabled={count === 0} onPress={next} testID="onboarding-next" />}
    >
      <View style={styles.choices}>
        <Reveal index={3} style={styles.counterRow}>
          <View style={styles.counter} accessibilityLabel={selectionCount(count)}>
            <View style={[styles.dot, count > 0 && styles.dotOn]} />
            <Animated.Text
              key={count}
              entering={FadeIn.duration(motion.small)}
              style={styles.counterText}
            >
              {selectionCount(count)}
            </Animated.Text>
          </View>
        </Reveal>
        <View role="group" accessibilityLabel="Obstacles, deux au plus" style={styles.grid}>
          <View style={styles.row}>
            {card(0)}
            {card(1)}
          </View>
          <View style={styles.row}>
            {card(2)}
            {card(3)}
          </View>
          {card(4, true)}
        </View>
      </View>
    </StepLayout>
  );
}

const styles = StyleSheet.create({
  choices: { gap: space.md, marginTop: -space.xs },
  counterRow: { flexDirection: 'row' },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.sm,
    height: 30,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: dm.glassBorder,
    backgroundColor: dm.glassSoft,
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: dm.textMuted },
  dotOn: { backgroundColor: dm.violet, boxShadow: '0 0 8px rgba(151,133,255,0.9)' },
  counterText: { ...type.caption, color: dm.text, fontVariant: ['tabular-nums'] },
  grid: { gap: space.sm },
  row: { flexDirection: 'row', gap: space.sm },
  cell: { flex: 1 },
  notice: {
    alignSelf: 'center',
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(185,171,255,0.3)',
    backgroundColor: 'rgba(151,133,255,0.12)',
  },
  noticeText: { ...type.caption, color: dm.lavender, textAlign: 'center' },
});
