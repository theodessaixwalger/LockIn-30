import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { parseMinutes } from '@/services/taskService';
import { type } from '@/theme/daymark';
import { DaymarkCTA } from './cta';
import { DaymarkField } from './field';
import { GlassBottomSheet } from './glass';

/** Feuille de verre pour saisir une durée en minutes, entre `min` et `max` (durée personnalisée). */
export function MinutesSheet({
  visible,
  title,
  initial,
  min,
  max,
  onClose,
  onConfirm,
}: {
  visible: boolean;
  title: string;
  initial: number | null;
  min: number;
  max: number;
  onClose(): void;
  onConfirm(minutes: number): void;
}) {
  const [text, setText] = useState('');
  useEffect(() => {
    if (visible) setText(initial ? String(initial) : '');
  }, [visible, initial]);
  const minutes = parseMinutes(text);
  const valid = Number.isInteger(minutes) && minutes >= min && minutes <= max;

  return (
    <GlassBottomSheet visible={visible} onClose={onClose}>
      <Text style={type.eyebrow}>DURÉE PERSONNALISÉE</Text>
      <Text style={[type.heading, { fontSize: 20, lineHeight: 25 }]}>{title}</Text>
      <DaymarkField
        testID="minutes-input"
        label="MINUTES"
        value={text}
        onChangeText={(value) => setText(value.replace(/[^0-9]/g, ''))}
        keyboardType="number-pad"
        maxLength={3}
        placeholder={`Entre ${min} et ${max}`}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={() => valid && onConfirm(minutes)}
        error={text && !valid ? `Indique une durée entre ${min} et ${max} minutes.` : undefined}
      />
      <DaymarkCTA testID="minutes-confirm" label="Valider" icon={null} disabled={!valid} onPress={() => onConfirm(minutes)} />
    </GlassBottomSheet>
  );
}
