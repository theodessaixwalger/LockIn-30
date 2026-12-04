import CircleCheck from 'lucide-react-native/icons/circle-check';
import NotebookPen from 'lucide-react-native/icons/notebook-pen';
import Timer from 'lucide-react-native/icons/timer';
import Zap from 'lucide-react-native/icons/zap';
import { useMemo } from 'react';
import { View } from 'react-native';
import { Card } from '@/components/atlas/panelui/card/card';
import { Screen } from '@/components/layout/screen';
import { StatTile } from '@/components/progress/stat-tile';
import { WeekCalendar } from '@/components/progress/week-calendar';
import { Ring } from '@/components/ui/ring';
import { Text } from '@/components/ui/text';
import { reviewDatesBetween } from '@/database/repositories/reviews';
import { completedSessionsBetween } from '@/database/repositories/sessions';
import { taskCountsByDay } from '@/database/repositories/tasks';
import { useAccess } from '@/features/premium/access';
import { useQuery } from '@/hooks/use-query';
import { useToday } from '@/hooks/use-today';
import { surface } from '@/lib/theme';
import { periodStats } from '@/services/progressService';
import { dayRange, formatDuration, lastDays } from '@/utils/dates';

function consistencyMessage(consistency: number | null) {
  if (consistency == null) return 'Planifie quelques priorités : ta régularité s’affichera ici.';
  if (consistency >= 0.8) return 'Belle régularité. Garde ce rythme, sans viser la perfection.';
  if (consistency >= 0.5) return 'Tu avances. Une priorité à la fois suffit.';
  return 'Chaque priorité accomplie compte. Recommence simplement demain.';
}

function plannedSummary(completed: number, planned: number) {
  if (!planned) return 'Aucune priorité prévue sur la période.';
  return `${completed} ${completed > 1 ? 'priorités accomplies' : 'priorité accomplie'} sur ${planned} ${planned > 1 ? 'prévues' : 'prévue'}.`;
}

export default function ProgressScreen() {
  const today = useToday();
  const { historyDays } = useAccess();
  const days = useMemo(() => lastDays(today, historyDays), [today, historyDays]);
  const stats = useQuery(
    (db) => {
      const first = days[0];
      const sessions = completedSessionsBetween(db, dayRange(first)[0], dayRange(today)[1]);
      return periodStats(days, taskCountsByDay(db, first, today), sessions, reviewDatesBetween(db, first, today));
    },
    [days, today],
  );
  const percent = stats.consistency == null ? null : Math.round(stats.consistency * 100);

  return (
    <Screen>
      <View className="gap-1">
        <Text variant="h1">Progrès</Text>
        <Text className="text-muted-foreground">Tes {historyDays} derniers jours, calculés à partir de ce que tu as vraiment fait.</Text>
      </View>

      <Card testID="consistency" className="gap-stack p-gutter shadow-none" style={surface.card}>
        <View className="flex-row items-center gap-gutter">
          <Ring value={stats.consistency ?? 0} size={112} stroke={10}>
            <Text className="text-[26px] font-bold tabular-nums tracking-[-1px]">{percent == null ? '–' : `${percent} %`}</Text>
          </Ring>
          <View className="flex-1 gap-1">
            <Text className="text-lg font-semibold tracking-[-0.4px]">Régularité</Text>
            <Text className="text-sm text-muted-foreground">{plannedSummary(stats.completed, stats.planned)}</Text>
          </View>
        </View>
        <Text className="text-sm">{consistencyMessage(stats.consistency)}</Text>
      </Card>

      <View className="gap-tight">
        <View className="flex-row gap-tight">
          <StatTile icon={CircleCheck} value={`${stats.completed} / ${stats.planned}`} label="Priorités accomplies" />
          <StatTile icon={Zap} value={String(stats.sessions)} label="Sessions de focus terminées" />
        </View>
        <View className="flex-row gap-tight">
          <StatTile icon={Timer} value={formatDuration(stats.focusSeconds / 60)} label="Temps de focus" />
          <StatTile icon={NotebookPen} value={`${stats.reviews} / ${historyDays}`} label="Bilans écrits" />
        </View>
      </View>

      <Text variant="h4" className="pt-tight">
        Jour par jour
      </Text>
      <WeekCalendar days={stats.days} today={today} />
    </Screen>
  );
}
