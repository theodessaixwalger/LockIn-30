import Constants from 'expo-constants';
import { useSQLiteContext } from 'expo-sqlite';
import RotateCcw from 'lucide-react-native/icons/rotate-ccw';
import Smartphone from 'lucide-react-native/icons/smartphone';
import { useState } from 'react';
import { Alert, View } from 'react-native';
import { Card } from '@/components/atlas/panelui/card/card';
import { Field } from '@/components/atlas/panelui/field/field';
import { RadioGroup } from '@/components/atlas/panelui/radio-group/radio-group';
import { Sheet } from '@/components/layout/sheet';
import { Button } from '@/components/ui/button';
import { DateTimeField } from '@/components/ui/date-time-field';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { appConfig } from '@/config/app';
import { DEFAULT_PLANNING_TIME } from '@/constants';
import { getProfile, restartOnboarding, updateProfile } from '@/database/repositories/profile';
import { useQuery } from '@/hooks/use-query';
import { dateToTime, timeToDate } from '@/utils/dates';

const GOALS = appConfig.onboarding.questions.find((question) => question.id === 'goal')?.options ?? [];

export default function Settings() {
  const db = useSQLiteContext();
  const profile = useQuery(getProfile, []);
  const [name, setName] = useState(profile?.name ?? '');
  const [goal, setGoal] = useState(profile?.main_goal ?? undefined);
  const [time, setTime] = useState(profile?.planning_time ?? DEFAULT_PLANNING_TIME);
  const changed =
    name.trim() !== (profile?.name ?? '') ||
    (goal ?? null) !== (profile?.main_goal ?? null) ||
    time !== (profile?.planning_time ?? DEFAULT_PLANNING_TIME);

  const confirmRestart = () =>
    Alert.alert('Revoir l’introduction ?', 'Tes priorités, sessions et bilans sont conservés.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Revoir', onPress: () => restartOnboarding(db) },
    ]);

  return (
    <Sheet title="Réglages">
      <Field>
        <Field.Label>Prénom</Field.Label>
        <Input
          testID="settings-name"
          value={name}
          onChangeText={setName}
          placeholder="Ton prénom"
          autoComplete="given-name"
          autoCapitalize="words"
          maxLength={40}
          accessibilityLabel="Prénom"
          className="h-12 rounded-xl"
        />
      </Field>

      <Field>
        <Field.Label>Objectif principal</Field.Label>
        <RadioGroup variant="card" value={goal} onValueChange={setGoal} accessibilityLabel="Objectif principal">
          {GOALS.map((option) => (
            <RadioGroup.Item key={option} value={option} label={option} className="p-3" />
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

      <Button
        testID="settings-save"
        size="lg"
        disabled={!changed}
        onPress={() => updateProfile(db, { name, main_goal: goal ?? null, planning_time: time })}
      >
        <Text>{changed ? 'Enregistrer' : 'Enregistré'}</Text>
      </Button>

      <View className="gap-tight">
        <Button testID="settings-restart" variant="secondary" className="justify-start border border-white/10" onPress={confirmRestart}>
          <Icon as={RotateCcw} size={18} />
          <Text>Revoir l’introduction</Text>
        </Button>
        <Card className="flex-row gap-stack border-white/10 bg-card/60 p-pad">
          <Icon as={Smartphone} size={20} className="mt-0.5 text-primary" />
          <View className="flex-1 gap-1">
            <Text className="font-semibold">Tes données</Text>
            <Text className="text-sm text-muted-foreground">
              Tes données sont stockées localement sur cet appareil. La synchronisation dans le cloud n’est pas disponible dans cette
              version.
            </Text>
          </View>
        </Card>
      </View>

      <Text testID="settings-version" className="text-center text-xs text-muted-foreground">
        {appConfig.name} · version {Constants.expoConfig?.version ?? appConfig.version}
      </Text>
    </Sheet>
  );
}
