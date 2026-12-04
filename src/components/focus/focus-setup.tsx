import { useRouter } from 'expo-router';
import LifeBuoy from 'lucide-react-native/icons/life-buoy';
import Play from 'lucide-react-native/icons/play';
import { useState } from 'react';
import { View } from 'react-native';
import { Field } from '@/components/atlas/panelui/field/field';
import { RadioGroup } from '@/components/atlas/panelui/radio-group/radio-group';
import { Button } from '@/components/ui/button';
import { ChoiceChips } from '@/components/ui/choice-chips';
import { Glass } from '@/components/ui/glass';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Ring } from '@/components/ui/ring';
import { Text } from '@/components/ui/text';
import { FOCUS_PRESETS, MAX_FOCUS_MINUTES } from '@/constants';
import { formatClock } from '@/services/focusService';
import { parseMinutes } from '@/services/taskService';
import type { Task } from '@/types';

const PRESETS = [...FOCUS_PRESETS.map((m) => ({ value: String(m), label: `${m} min` })), { value: 'custom', label: 'Autre' }];

/** Réglage d'une nouvelle session : durée et Démarrer d'abord, priorité associée facultative ensuite. */
export function FocusSetup({
  tasks,
  taskId,
  onTaskChange,
  onStart,
}: {
  /** Priorités du jour pas encore faites. */
  tasks: Task[];
  /** Id de la priorité choisie, ou 'none'. */
  taskId: string;
  onTaskChange(id: string): void;
  onStart(minutes: number): void;
}) {
  const router = useRouter();
  const [preset, setPreset] = useState('25');
  const [custom, setCustom] = useState('');
  const minutes = preset === 'custom' ? parseMinutes(custom) : Number(preset);
  const valid = Number.isInteger(minutes) && minutes >= 1 && minutes <= MAX_FOCUS_MINUTES;
  const invalidCustom = preset === 'custom' && custom !== '' && !valid;
  const selected = tasks.find((task) => String(task.id) === taskId);

  return (
    <>
      <View className="items-center gap-stack py-stack">
        <Ring value={1} size={264} stroke={12}>
          <Text className="font-display text-[64px] leading-[72px]">{valid ? formatClock(minutes * 60_000) : '--:--'}</Text>
          <Text className="text-sm text-muted-foreground">Prêt quand tu l’es</Text>
        </Ring>
        {selected ? (
          <Text className="text-center text-base text-muted-foreground" numberOfLines={2}>
            Sur : <Text className="font-semibold text-foreground">{selected.title}</Text>
          </Text>
        ) : null}
      </View>

      <View className="gap-stack">
        <Field invalid={invalidCustom}>
          <ChoiceChips
            options={PRESETS}
            value={preset}
            onChange={setPreset}
            accessibilityLabel="Durée de la session"
            itemClassName="flex-1 px-2"
          />
          {preset === 'custom' ? (
            <Input
              testID="focus-custom-minutes"
              value={custom}
              onChangeText={setCustom}
              keyboardType="number-pad"
              autoFocus
              placeholder={`Minutes (1 à ${MAX_FOCUS_MINUTES})`}
              maxLength={3}
              accessibilityLabel="Durée en minutes"
              className="h-12 rounded-xl"
            />
          ) : null}
          <Field.Error errors={invalidCustom ? [`Entre 1 et ${MAX_FOCUS_MINUTES} minutes.`] : undefined} />
        </Field>

        <Button testID="focus-start" size="lg" disabled={!valid} onPress={() => onStart(minutes)}>
          <Icon as={Play} size={18} />
          <Text>Démarrer</Text>
        </Button>
        <Button
          testID="focus-rescue"
          variant="ghost"
          onPress={() => router.push(selected ? { pathname: '/rescue', params: { taskId: String(selected.id) } } : '/rescue')}
        >
          <Icon as={LifeBuoy} size={18} className="text-muted-foreground" />
          <Text className="text-muted-foreground">Du mal à démarrer ? Mode secours</Text>
        </Button>
      </View>

      {tasks.length ? (
        <Glass className="p-pad">
          <Field>
            <Field.Label>Priorité associée (facultatif)</Field.Label>
            <RadioGroup variant="card" value={taskId} onValueChange={onTaskChange} accessibilityLabel="Priorité associée">
              {tasks.map((task) => (
                <RadioGroup.Item key={task.id} value={String(task.id)} label={task.title} className="p-3" />
              ))}
              <RadioGroup.Item value="none" label="Sans priorité" className="p-3" />
            </RadioGroup>
          </Field>
        </Glass>
      ) : null}
    </>
  );
}
