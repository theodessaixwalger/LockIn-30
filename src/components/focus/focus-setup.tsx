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

const PRESETS = [...FOCUS_PRESETS.map((m) => ({ value: String(m), label: `${m} min` })), { value: 'custom', label: 'Personnalisée' }];

/** Réglage d'une nouvelle session : durée, priorité associée facultative. */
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
  const [preset, setPreset] = useState('25');
  const [custom, setCustom] = useState('');
  const minutes = preset === 'custom' ? parseMinutes(custom) : Number(preset);
  const valid = Number.isInteger(minutes) && minutes >= 1 && minutes <= MAX_FOCUS_MINUTES;

  return (
    <>
      <View className="items-center py-stack">
        <Ring value={1} size={264} stroke={12}>
          <Text className="font-display text-[64px] leading-[72px]">{valid ? formatClock(minutes * 60_000) : '--:--'}</Text>
          <Text className="text-sm text-muted-foreground">Prêt quand tu l’es</Text>
        </Ring>
      </View>

      <Glass className="gap-section p-gutter">
        <Field invalid={preset === 'custom' && custom !== '' && !valid}>
          <Field.Label>Durée</Field.Label>
          <ChoiceChips options={PRESETS} value={preset} onChange={setPreset} accessibilityLabel="Durée de la session" />
          {preset === 'custom' ? (
            <Input
              testID="focus-custom-minutes"
              value={custom}
              onChangeText={setCustom}
              keyboardType="number-pad"
              placeholder={`Minutes (1 à ${MAX_FOCUS_MINUTES})`}
              maxLength={3}
              accessibilityLabel="Durée en minutes"
              className="h-12 w-56 rounded-xl"
            />
          ) : null}
          <Field.Error errors={preset === 'custom' && custom !== '' && !valid ? [`Entre 1 et ${MAX_FOCUS_MINUTES} minutes.`] : undefined} />
        </Field>

        {tasks.length ? (
          <Field>
            <Field.Label>Priorité associée (facultatif)</Field.Label>
            <RadioGroup variant="card" value={taskId} onValueChange={onTaskChange} accessibilityLabel="Priorité associée">
              {tasks.map((task) => (
                <RadioGroup.Item key={task.id} value={String(task.id)} label={task.title} className="p-3" />
              ))}
              <RadioGroup.Item value="none" label="Sans priorité" className="p-3" />
            </RadioGroup>
          </Field>
        ) : null}
      </Glass>

      <Button testID="focus-start" size="lg" disabled={!valid} onPress={() => onStart(minutes)}>
        <Icon as={Play} size={18} />
        <Text>Démarrer</Text>
      </Button>
    </>
  );
}
