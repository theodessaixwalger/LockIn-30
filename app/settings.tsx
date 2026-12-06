import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import RotateCcw from 'lucide-react-native/icons/rotate-ccw';
import Smartphone from 'lucide-react-native/icons/smartphone';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Field } from '@/components/atlas/panelui/field/field';
import { RadioGroup } from '@/components/atlas/panelui/radio-group/radio-group';
import { DaymarkCTA, type CTAState } from '@/components/daymark/cta';
import { GlassButton, GlassSurface } from '@/components/daymark/glass';
import { haptic } from '@/components/daymark/motion';
import { Sheet } from '@/components/layout/sheet';
import { DateTimeField } from '@/components/ui/date-time-field';
import { appConfig } from '@/config/app';
import { DEFAULT_PLANNING_TIME } from '@/constants';
import { getProfile, restartOnboarding, updateProfile } from '@/database/repositories/profile';
import { SubscriptionSection } from '@/features/premium/subscription-section';
import { useQuery } from '@/hooks/use-query';
import { GOALS } from '@/services/onboardingService';
import { dm, radius, space, type } from '@/theme/daymark';
import { dateToTime, timeToDate } from '@/utils/dates';

/** Réglages : objectif, heure de planification, introduction, informations sur les données. Pas de prénom : rien ne l'affiche. */
export default function Settings() {
  const db = useSQLiteContext();
  const router = useRouter();
  const profile = useQuery(getProfile, []);
  const [goal, setGoal] = useState(profile?.main_goal ?? undefined);
  const [time, setTime] = useState(profile?.planning_time ?? DEFAULT_PLANNING_TIME);
  const [state, setState] = useState<CTAState>('idle');
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    try {
      updateProfile(db, { name: profile?.name ?? '', main_goal: goal ?? null, planning_time: time });
    } catch {
      haptic.warn();
      setError('Impossible d’enregistrer pour le moment. Tes choix sont conservés, réessaie.');
      return;
    }
    setError(null);
    haptic.success();
    setState('success');
    setTimeout(() => router.back(), 450);
  };

  const confirmRestart = () =>
    Alert.alert('Revoir l’introduction ?', 'Tes priorités, sessions et bilans sont conservés.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Revoir', onPress: () => restartOnboarding(db) },
    ]);

  return (
    <Sheet title="Réglages">
      <Field>
        <Field.Label>Objectif principal</Field.Label>
        <RadioGroup variant="card" value={goal} onValueChange={setGoal} accessibilityLabel="Objectif principal">
          {GOALS.map((option) => (
            <RadioGroup.Item key={option.value} value={option.value} label={option.title} className="p-3" />
          ))}
        </RadioGroup>
      </Field>

      <Field>
        <Field.Label>Heure de planification</Field.Label>
        <Field.Description>Ton moment pour choisir les priorités du jour.</Field.Description>
        <DateTimeField
          mode="time"
          value={timeToDate(time)}
          onChange={(date) => setTime(dateToTime(date))}
          accessibilityLabel="Heure de planification"
        />
      </Field>

      <View style={styles.save}>
        {error ? (
          <Text style={styles.error} role="alert">
            {error}
          </Text>
        ) : null}
        <DaymarkCTA testID="settings-save" label="Enregistrer" icon={null} feedback="none" state={state} onPress={save} />
      </View>

      <SubscriptionSection />

      <View style={styles.group}>
        <GlassButton testID="settings-restart" icon={RotateCcw} label="Revoir l’introduction" onPress={confirmRestart} />
        <GlassSurface style={styles.data}>
          <Smartphone size={20} color={dm.violet} strokeWidth={1.8} />
          <View style={styles.dataText}>
            <Text style={type.heading}>Tes données</Text>
            <Text style={type.caption}>
              Tes données sont stockées localement sur cet appareil. La synchronisation dans le cloud n’est pas disponible dans cette
              version.
            </Text>
          </View>
        </GlassSurface>
      </View>

      <Text testID="settings-version" style={styles.version}>
        {appConfig.name} · version {Constants.expoConfig?.version ?? appConfig.version}
      </Text>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  save: { gap: space.sm },
  error: { ...type.caption, color: dm.danger, textAlign: 'center' },
  group: { gap: space.sm },
  data: { flexDirection: 'row', gap: space.md, padding: space.md, borderRadius: radius.lg },
  dataText: { flex: 1, gap: space.xxs },
  version: { ...type.caption, fontSize: 12, color: dm.textMuted, textAlign: 'center' },
});
