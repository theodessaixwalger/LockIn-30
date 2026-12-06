import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { haptic } from '@/components/daymark/motion';
import type { Bucket } from '@/services/progressService';
import { dm, motion, space, type } from '@/theme/daymark';
import { formatDuration, formatMonth, formatWeekday, parseDay } from '@/utils/dates';

const HEIGHT = 132;
const LABEL = 44;
const dayMonth = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
const month = new Intl.DateTimeFormat('fr-FR', { month: 'short' });
const full = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

const minutesOf = (bucket: Bucket) => Math.floor(bucket.focusSeconds / 60);

/** Libellé d'un point sous l'axe ; `null` pour en sauter certains quand ils sont nombreux. */
function axisLabel(bucket: Bucket, unit: 'day' | 'week' | 'month', i: number, count: number): string | null {
  const date = parseDay(bucket.from);
  if (unit === 'day' && count <= 7) return formatWeekday(bucket.from).slice(0, 3);
  const step = Math.ceil(count / 6);
  if ((count - 1 - i) % step !== 0) return null;
  if (unit === 'day') return String(date.getDate());
  return unit === 'week' ? dayMonth.format(date) : month.format(date);
}

function describe(bucket: Bucket, unit: 'day' | 'week' | 'month') {
  const label =
    unit === 'day'
      ? full.format(parseDay(bucket.from))
      : unit === 'week'
        ? `semaine du ${dayMonth.format(parseDay(bucket.from))}`
        : formatMonth(bucket.from.slice(0, 7));
  return `${label} : ${formatDuration(minutesOf(bucket))}`;
}

/**
 * Focus Activity : une barre par jour, semaine ou mois ; dégradé violet vers lavande, axe minimal, valeur au toucher.
 * Les barres montent l'une après l'autre ; chacune est lisible par le lecteur d'écran.
 */
export function FocusChart({ buckets, unit }: { buckets: Bucket[]; unit: 'day' | 'week' | 'month' }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [width, setWidth] = useState(0);
  const max = Math.max(...buckets.map(minutesOf), 1);
  useEffect(() => setSelected(null), [buckets]);
  const shown = selected != null ? buckets[selected] : null;

  return (
    <View style={styles.root}>
      <View style={styles.readout}>
        <Text style={styles.readoutText} numberOfLines={1}>
          {shown ? describe(shown, unit) : `Maximum : ${formatDuration(max)}`}
        </Text>
      </View>
      <View style={styles.plot}>
        <View pointerEvents="none" style={[styles.grid, { top: 0 }]} />
        <View pointerEvents="none" style={[styles.grid, { top: HEIGHT / 2 }]} />
        {buckets.map((bucket, i) => (
          <Bar
            key={bucket.from}
            index={i}
            value={minutesOf(bucket) / max}
            selected={selected === i}
            label={describe(bucket, unit)}
            onPress={() => {
              haptic.select();
              setSelected(selected === i ? null : i);
            }}
          />
        ))}
      </View>
      {/* Libellés centrés sous leur barre, libres de déborder sur les voisines (qui n'en ont pas). */}
      <View style={styles.axis} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} importantForAccessibility="no-hide-descendants">
        {width
          ? buckets.map((bucket, i) => {
              const text = axisLabel(bucket, unit, i, buckets.length);
              const slot = width / buckets.length;
              return text ? (
                <Text key={bucket.from} style={[styles.axisText, { left: slot * (i + 0.5) - LABEL / 2 }]} numberOfLines={1}>
                  {text}
                </Text>
              ) : null;
            })
          : null}
      </View>
    </View>
  );
}

function Bar({ index, value, selected, label, onPress }: { index: number; value: number; selected: boolean; label: string; onPress(): void }) {
  const height = useSharedValue(0);
  useEffect(() => {
    height.value = withDelay(Math.min(index, 30) * 18, withTiming(value, { duration: 620, easing: motion.out }));
  }, [value, index, height]);
  const style = useAnimatedStyle(() => ({ height: Math.max(height.value * HEIGHT, value > 0 ? 4 : 2) }));
  return (
    <Pressable style={styles.slot} onPress={onPress} accessibilityRole="button" accessibilityLabel={label} aria-selected={selected}>
      <Animated.View style={[styles.bar, value > 0 ? styles.barOn : styles.barEmpty, selected && styles.barSelected, style]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.xs },
  readout: { minHeight: 18 },
  readoutText: { ...type.caption, fontSize: 12.5, color: dm.textSecondary },
  plot: { height: HEIGHT, flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  grid: { position: 'absolute', left: 0, right: 0, height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(255,255,255,0.08)' },
  slot: { flex: 1, height: '100%', justifyContent: 'flex-end', alignItems: 'center' },
  bar: { width: '78%', maxWidth: 22, borderRadius: 6, borderCurve: 'continuous' },
  barOn: {
    backgroundImage: 'linear-gradient(180deg, #B9ABFF 0%, #9785FF 60%, #7665DB 100%)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35)',
  },
  barEmpty: { backgroundColor: 'rgba(255,255,255,0.08)' },
  barSelected: { boxShadow: '0 0 0 2px rgba(205,196,255,0.9), 0 0 16px rgba(151,133,255,0.8)' },
  axis: { height: 14 },
  axisText: { position: 'absolute', width: LABEL, ...type.caption, fontSize: 10, lineHeight: 13, color: dm.textMuted, textAlign: 'center' },
});
