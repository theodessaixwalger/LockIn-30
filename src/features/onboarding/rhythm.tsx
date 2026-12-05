import type { LucideIcon } from 'lucide-react-native';
import Clock from 'lucide-react-native/icons/clock';
import Moon from 'lucide-react-native/icons/moon';
import Sun from 'lucide-react-native/icons/sun';
import Sunrise from 'lucide-react-native/icons/sunrise';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DaymarkCTA } from '@/components/daymark/cta';
import { GlassBottomSheet, GlassButton, GlassSelectionCard } from '@/components/daymark/glass';
import { Reveal } from '@/components/daymark/motion';
import { DateTimeField } from '@/components/ui/date-time-field';
import { DEFAULT_PLANNING_TIME } from '@/constants';
import { isStepComplete, isValidTime, RHYTHMS, type Rhythm } from '@/services/onboardingService';
import { space, type } from '@/theme/daymark';
import { dateToTime, timeToDate } from '@/utils/dates';
import { StepLayout } from './layout';
import type { StepProps } from './use-onboarding';

const ICONS: Record<Rhythm, LucideIcon> = { morning: Sunrise, afternoon: Sun, evening: Moon };

// Même carte, lumière propre à chaque moment : lavande froide, violet plus lumineux, graphite et halo bleu-violet.
const LIGHTS: Record<Rhythm, string> = {
  morning: 'radial-gradient(circle at 100% 0%, rgba(236,233,255,0.2) 0%, rgba(236,233,255,0) 65%)',
  afternoon: 'radial-gradient(circle at 100% 0%, rgba(151,133,255,0.3) 0%, rgba(151,133,255,0) 70%)',
  evening:
    'radial-gradient(circle at 100% 100%, rgba(119,124,255,0.22) 0%, rgba(119,124,255,0) 70%), linear-gradient(180deg, rgba(4,5,9,0.4) 0%, rgba(4,5,9,0.4) 100%)',
};

/** 05 — Moment pour préparer sa journée : un moment suggéré, ou une heure précise. */
export function RhythmStep({ answers, update, next, error }: StepProps) {
  const custom = answers.preference === 'custom';
  const [sheet, setSheet] = useState(false);
  const [draft, setDraft] = useState(new Date());

  const openSheet = () => {
    setDraft(timeToDate(custom && answers.time ? answers.time : DEFAULT_PLANNING_TIME));
    setSheet(true);
  };
  // Annuler ne touche à rien : le choix précédent reste.
  const confirm = () => {
    const time = dateToTime(draft);
    if (!isValidTime(time)) return;
    update({ preference: 'custom', time });
    setSheet(false);
  };

  return (
    <>
      <StepLayout
        testID="onboarding-rhythm"
        eyebrow="FIND YOUR RHYTHM"
        title="Quand préfères-tu préparer ta journée ?"
        description="Trouve ton moment idéal pour prendre du recul, définir tes priorités et te concentrer sur ce qui compte."
        error={error}
        footer={<DaymarkCTA label="Continuer" disabled={!isStepComplete(4, answers)} onPress={next} testID="onboarding-next" />}
      >
        <View role="radiogroup" accessibilityLabel="Moment de planification" style={styles.list}>
          {RHYTHMS.map((rhythm, i) => (
            <Reveal key={rhythm.value} index={3 + i}>
              <GlassSelectionCard
                testID={`rhythm-${rhythm.value}`}
                icon={ICONS[rhythm.value]}
                title={rhythm.title}
                meta={rhythm.time}
                description={rhythm.description}
                tint={LIGHTS[rhythm.value]}
                selected={answers.preference === rhythm.value}
                onPress={() => update({ preference: rhythm.value, time: rhythm.time })}
                style={styles.large}
              />
            </Reveal>
          ))}
          <Reveal index={6}>
            <GlassSelectionCard
              testID="rhythm-custom"
              icon={Clock}
              title="Choisir une heure précise"
              meta={custom ? (answers.time ?? undefined) : undefined}
              description={custom ? 'Ton horaire personnalisé.' : 'Le moment exact qui te convient.'}
              selected={custom}
              onPress={openSheet}
            />
          </Reveal>
        </View>
      </StepLayout>

      <GlassBottomSheet visible={sheet} onClose={() => setSheet(false)}>
        <View style={styles.sheetText}>
          <Text style={[type.displayMedium, styles.sheetTitle]} role="heading">
            Personnaliser mon horaire
          </Text>
          <Text style={type.body}>Choisis le moment qui te convient le mieux.</Text>
        </View>
        <View style={styles.picker}>
          <DateTimeField mode="time" display="spinner" value={draft} onChange={setDraft} accessibilityLabel="Heure de planification" />
        </View>
        <DaymarkCTA label="Confirmer" onPress={confirm} testID="rhythm-confirm" />
        <GlassButton label="Annuler" onPress={() => setSheet(false)} testID="rhythm-cancel" />
      </GlassBottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm - 2 },
  large: { minHeight: 84 },
  sheetText: { gap: space.xs },
  sheetTitle: { fontSize: 24, lineHeight: 29 },
  picker: { alignItems: 'center' },
});
