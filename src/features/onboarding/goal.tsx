import type { LucideIcon } from 'lucide-react-native';
import BookOpen from 'lucide-react-native/icons/book-open';
import Hourglass from 'lucide-react-native/icons/hourglass';
import Rocket from 'lucide-react-native/icons/rocket';
import Target from 'lucide-react-native/icons/target';
import Zap from 'lucide-react-native/icons/zap';
import { View } from 'react-native';
import { DaymarkCTA } from '@/components/daymark/cta';
import { GlassSelectionCard } from '@/components/daymark/glass';
import { Reveal } from '@/components/daymark/motion';
import { GOALS, type Goal } from '@/services/onboardingService';
import { space } from '@/theme/daymark';
import { StepLayout } from './layout';
import type { StepProps } from './use-onboarding';

const ICONS: Record<Goal, LucideIcon> = {
  discipline: Target,
  productivity: Zap,
  procrastination: Hourglass,
  studies: BookOpen,
  personal_project: Rocket,
};

/** 02 — Objectif principal : un seul choix. */
export function GoalStep({ answers, update, next, error }: StepProps) {
  return (
    <StepLayout
      testID="onboarding-goal"
      eyebrow="CHOOSE YOUR FOCUS"
      title="Qu’est-ce que tu veux améliorer ?"
      description="Chaque changement commence par une décision. Choisis ce qui compte le plus pour toi."
      error={error}
      footer={<DaymarkCTA label="Continuer" disabled={!answers.goal} onPress={next} testID="onboarding-next" />}
    >
      <View role="radiogroup" accessibilityLabel="Objectif principal" style={{ gap: space.sm - 2 }}>
        {GOALS.map((goal, i) => (
          <Reveal key={goal.value} index={3 + i}>
            <GlassSelectionCard
              testID={`goal-${goal.value}`}
              icon={ICONS[goal.value]}
              title={goal.title}
              description={goal.description}
              selected={answers.goal === goal.value}
              onPress={() => update({ goal: goal.value })}
            />
          </Reveal>
        ))}
      </View>
    </StepLayout>
  );
}
