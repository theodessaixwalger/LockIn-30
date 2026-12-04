import { View } from 'react-native';
import { Card } from '@/components/atlas/panelui/card/card';
import { Ring, TRACK } from '@/components/ui/ring';
import { Text } from '@/components/ui/text';
import { colors, surface } from '@/lib/theme';
import { cn } from '@/lib/utils';
import type { DayStats } from '@/services/progressService';
import { formatLongDate, formatWeekday, parseDay } from '@/utils/dates';

function describe(day: DayStats, today: string) {
  const parts = [formatLongDate(day.date, today)];
  parts.push(day.planned ? `${day.completed} priorité(s) accomplie(s) sur ${day.planned}` : 'aucune priorité prévue');
  if (day.sessions) parts.push(`${day.sessions} session(s) de focus`);
  if (day.reviewed) parts.push('bilan écrit');
  return parts.join(', ');
}

/** Les jours de la période : anneau = part des priorités accomplies, point = au moins une session de focus. */
export function WeekCalendar({ days, today }: { days: DayStats[]; today: string }) {
  return (
    <Card className="gap-stack p-pad shadow-none" style={surface.card}>
      <View className="flex-row justify-between">
        {days.map((day) => (
          <View
            key={day.date}
            accessible
            accessibilityLabel={describe(day, today)}
            className={cn('flex-1 items-center gap-1.5 rounded-xl py-2', day.date === today && 'bg-accent')}
          >
            <Text className={cn('text-[11px] font-medium', day.date === today ? 'text-brand' : 'text-muted-foreground')}>
              {formatWeekday(day.date).replace('.', '')}
            </Text>
            <Ring value={day.rate ?? 0} size={36} stroke={4} trackColor={day.rate == null ? colors.secondary : TRACK}>
              <Text className="text-xs font-semibold">{parseDay(day.date).getDate()}</Text>
            </Ring>
            <Text className="text-[10px] text-muted-foreground">{day.rate == null ? '–' : `${Math.round(day.rate * 100)} %`}</Text>
            <View className={cn('h-1.5 w-1.5 rounded-full', day.sessions ? 'bg-brand' : 'bg-transparent')} />
          </View>
        ))}
      </View>
      <Text className="text-xs text-muted-foreground">
        L’anneau montre les priorités accomplies, le point une session de focus terminée. Un jour sans priorité reste neutre.
      </Text>
    </Card>
  );
}
