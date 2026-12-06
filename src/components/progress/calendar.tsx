import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { haptic } from '@/components/daymark/motion';
import type { DayStats, Period } from '@/services/progressService';
import { dm, space, type } from '@/theme/daymark';
import { addDays, formatDuration, formatLongDate, formatMonth, parseDay } from '@/utils/dates';

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
/** Lundi = 0. */
const weekdayOf = (key: string) => (parseDay(key).getDay() + 6) % 7;

function describe(day: DayStats | undefined, date: string) {
  if (!day) return `${formatLongDate(date)} : hors période`;
  const parts = [
    day.planned ? `${day.completed} priorité${day.completed > 1 ? 's' : ''} sur ${day.planned}` : 'aucune priorité',
    day.focusSeconds ? `${formatDuration(Math.floor(day.focusSeconds / 60))} de focus` : 'pas de focus',
    day.reviewed ? 'bilan complété' : 'pas de bilan',
  ];
  return `${formatLongDate(date)} : ${parts.join(', ')}`;
}

/**
 * Consistency Calendar : 7 jours en rangée, 30 jours en grille, l'historique mois par mois. Graphite : aucune
 * activité ; violet sombre : une action enregistrée ; lavande : toutes les priorités terminées ; contour violet : le
 * jour choisi. Aucune série, aucun jour « raté ».
 */
export function ConsistencyCalendar({
  period,
  days,
  today,
  firstDay,
  selected,
  onSelect,
}: {
  period: Period;
  days: DayStats[];
  today: string;
  firstDay: string;
  selected: string;
  onSelect(date: string): void;
}) {
  const byDate = new Map(days.map((day) => [day.date, day]));
  const [month, setMonth] = useState(today.slice(0, 7));

  const cell = (date: string, size: number) => (
    <DayCell key={date} date={date} day={byDate.get(date)} size={size} today={date === today} selected={date === selected} onSelect={onSelect} />
  );

  if (period === '7d')
    return (
      <View style={styles.week}>
        {days.map((day) => (
          <View key={day.date} style={styles.weekColumn}>
            <Text style={styles.weekday}>{WEEKDAYS[weekdayOf(day.date)]}</Text>
            {cell(day.date, 38)}
          </View>
        ))}
      </View>
    );

  // 30 jours : la grille commence au lundi de la semaine du premier jour ; Tout : le mois affiché.
  const [y, m] = month.split('-').map(Number);
  const first = period === '30d' ? days[0].date : `${month}-01`;
  const last = period === '30d' ? today : addDays(`${m === 12 ? y + 1 : y}-${String(m === 12 ? 1 : m + 1).padStart(2, '0')}-01`, -1);
  const keys: (string | null)[] = Array(weekdayOf(first)).fill(null);
  for (let date = first; date <= last; date = addDays(date, 1)) keys.push(date);

  return (
    <View style={styles.month}>
      {period === 'all' ? (
        <View style={styles.monthHead}>
          <MonthArrow label="Mois précédent" disabled={month <= firstDay.slice(0, 7)} onPress={() => setMonth(shift(month, -1))} icon="prev" />
          <Text style={styles.monthTitle} accessibilityRole="header">
            {formatMonth(month)}
          </Text>
          <MonthArrow label="Mois suivant" disabled={month >= today.slice(0, 7)} onPress={() => setMonth(shift(month, 1))} icon="next" />
        </View>
      ) : null}
      <View style={styles.grid}>
        {WEEKDAYS.map((label, i) => (
          <Text key={i} style={[styles.weekday, styles.gridItem]}>
            {label}
          </Text>
        ))}
        {keys.map((date, i) =>
          date ? (
            <View key={date} style={styles.gridItem}>
              {cell(date, 34)}
            </View>
          ) : (
            <View key={`blank${i}`} style={styles.gridItem} />
          ),
        )}
      </View>
    </View>
  );
}

const shift = (month: string, delta: number) => {
  const [y, m] = month.split('-').map(Number);
  const date = new Date(y, m - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
};

function MonthArrow({ label, disabled, onPress, icon }: { label: string; disabled: boolean; onPress(): void; icon: 'prev' | 'next' }) {
  const Icon = icon === 'prev' ? ChevronLeft : ChevronRight;
  return (
    <Pressable
      role="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={10}
      onPress={() => {
        haptic.select();
        onPress();
      }}
      style={[styles.arrow, disabled && { opacity: 0.3 }]}
    >
      <Icon size={18} color={dm.text} strokeWidth={2} />
    </Pressable>
  );
}

function DayCell({
  date,
  day,
  size,
  today,
  selected,
  onSelect,
}: {
  date: string;
  day: DayStats | undefined;
  size: number;
  today: boolean;
  selected: boolean;
  onSelect(date: string): void;
}) {
  // Hors période (avant la première utilisation, après aujourd'hui) : affiché, pas sélectionnable.
  const outside = !day;
  const tone = day?.allDone ? styles.allDone : day?.active ? styles.active : styles.none;
  return (
    <Pressable
      role="button"
      accessibilityLabel={describe(day, date)}
      aria-selected={selected}
      accessibilityState={{ disabled: outside, selected }}
      disabled={outside}
      onPress={() => {
        haptic.select();
        onSelect(date);
      }}
      style={[styles.cell, { width: size, height: size, borderRadius: size / 2 }, tone, outside && styles.outside, selected && styles.selected]}
    >
      <Text style={[styles.cellText, day?.allDone && { color: dm.deep }, today && styles.today]}>{parseDay(date).getDate()}</Text>
    </Pressable>
  );
}

/** Légende des états du calendrier. */
export function CalendarLegend() {
  const items = [
    ['Aucune activité', styles.none],
    ['Activité', styles.active],
    ['Tout terminé', styles.allDone],
  ] as const;
  return (
    <View style={styles.legend} accessible accessibilityLabel="Graphite : aucune activité. Violet : activité. Lavande : toutes les priorités terminées.">
      {items.map(([label, tone]) => (
        <View key={label} style={styles.legendItem}>
          <View style={[styles.legendDot, tone]} />
          <Text style={styles.legendText}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  weekColumn: { alignItems: 'center', gap: space.xs },
  weekday: { ...type.eyebrow, fontSize: 9.5, letterSpacing: 1, color: dm.textMuted, textAlign: 'center' },
  month: { gap: space.sm },
  monthHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  monthTitle: { ...type.heading, fontSize: 15 },
  arrow: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space.xs },
  gridItem: { width: `${100 / 7}%`, alignItems: 'center' },
  cell: { alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  none: { backgroundColor: 'rgba(255,255,255,0.045)', borderColor: 'rgba(255,255,255,0.07)' },
  active: { backgroundColor: 'rgba(118,101,219,0.38)', borderColor: 'rgba(151,133,255,0.42)' },
  allDone: { backgroundColor: dm.lavender, borderColor: '#D9D1FF', boxShadow: '0 0 14px rgba(185,171,255,0.55)' },
  outside: { opacity: 0.32 },
  selected: { borderWidth: 2, borderColor: dm.violet, boxShadow: '0 0 0 3px rgba(151,133,255,0.22), 0 0 14px rgba(151,133,255,0.7)' },
  cellText: { ...type.caption, fontSize: 12, fontVariant: ['tabular-nums'], color: dm.text },
  today: { fontFamily: type.heading.fontFamily },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5, borderWidth: 1 },
  legendText: { ...type.caption, fontSize: 11.5, color: dm.textMuted },
});
