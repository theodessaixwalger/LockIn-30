import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import Calendar from 'lucide-react-native/icons/calendar';
import Clock from 'lucide-react-native/icons/clock';
import { Platform, Pressable } from 'react-native';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { colors, surface } from '@/lib/theme';
import { dateToTime, dayKey, formatLongDate, formatTime } from '@/utils/dates';

interface Props {
  mode: 'date' | 'time';
  value: Date;
  onChange(value: Date): void;
  minimumDate?: Date;
  /** iOS : roue pour une étape dédiée, bouton compact dans un formulaire. */
  display?: 'compact' | 'spinner';
  accessibilityLabel: string;
}

/** Sélecteur natif : intégré à l'écran sur iOS, bouton qui ouvre le dialogue système sur Android. */
export function DateTimeField({ mode, value, onChange, minimumDate, display = 'compact', accessibilityLabel }: Props) {
  if (Platform.OS === 'ios') {
    return (
      <DateTimePicker
        value={value}
        mode={mode}
        display={display}
        locale="fr-FR"
        themeVariant="light"
        accentColor={colors.brand}
        minimumDate={minimumDate}
        minuteInterval={mode === 'time' ? 5 : undefined}
        onValueChange={(_, date) => onChange(date)}
        accessibilityLabel={accessibilityLabel}
        style={display === 'compact' ? { alignSelf: 'flex-start' } : undefined}
      />
    );
  }

  const label = mode === 'time' ? formatTime(dateToTime(value)) : formatLongDate(dayKey(value));
  return (
    <Pressable
      role="button"
      accessibilityLabel={`${accessibilityLabel} : ${label}`}
      onPress={() =>
        DateTimePickerAndroid.open({ value, mode, is24Hour: true, minimumDate, onValueChange: (_, date) => onChange(date) })
      }
      style={surface.chip}
      className="min-h-12 flex-row items-center gap-tight self-start rounded-full border border-border bg-card px-5 active:bg-secondary"
    >
      <Icon as={mode === 'time' ? Clock : Calendar} size={18} className="text-brand" />
      <Text className="font-medium">{label}</Text>
    </Pressable>
  );
}
