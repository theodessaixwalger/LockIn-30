import type { LucideIcon } from 'lucide-react-native';
import CloudRain from 'lucide-react-native/icons/cloud-rain';
import CloudSun from 'lucide-react-native/icons/cloud-sun';
import Sparkles from 'lucide-react-native/icons/sparkles';
import Sun from 'lucide-react-native/icons/sun';
import { StyleSheet, View } from 'react-native';
import { Chip } from '@/components/daymark/controls';
import { MOOD_LABELS } from '@/constants';
import { space } from '@/theme/daymark';
import type { Mood } from '@/types';

export const MOOD_ICONS: Record<Mood, LucideIcon> = { great: Sparkles, good: Sun, average: CloudSun, difficult: CloudRain };
const MOODS = Object.keys(MOOD_LABELS) as Mood[];

/** Humeur facultative : quatre tuiles côte à côte ; toucher l'humeur choisie la retire. */
export function MoodSelector({ value, onChange }: { value: Mood | null; onChange(mood: Mood | null): void }) {
  return (
    <View style={styles.row} role="radiogroup" accessibilityLabel="Humeur de la journée, facultatif">
      {MOODS.map((mood) => (
        <Chip
          key={mood}
          vertical
          testID={`mood-${mood}`}
          label={MOOD_LABELS[mood]}
          icon={MOOD_ICONS[mood]}
          selected={value === mood}
          onPress={() => onChange(value === mood ? null : mood)}
          style={styles.cell}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.xs },
  cell: { flex: 1 },
});
