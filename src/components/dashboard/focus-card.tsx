import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Play from 'lucide-react-native/icons/play';
import Timer from 'lucide-react-native/icons/timer';
import { Pressable, View } from 'react-native';
import { Card } from '@/components/atlas/panelui/card/card';
import { Countdown } from '@/components/atlas/panelui/countdown/countdown';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { completeDueSession, completedSessionsBetween, getActiveSession } from '@/database/repositories/sessions';
import { getTask } from '@/database/repositories/tasks';
import { useQuery } from '@/hooks/use-query';
import { endsAt, formatClock, remainingMs } from '@/services/focusService';
import type { Task } from '@/types';
import { dayRange, formatDuration } from '@/utils/dates';

/** Focus du jour : temps terminé aujourd'hui, session en cours, raccourci vers l'onglet Focus. */
export function FocusCard({ today, tasks }: { today: string; tasks: Task[] }) {
  const db = useSQLiteContext();
  const router = useRouter();
  const active = useQuery(getActiveSession, []);
  const activeTask = useQuery((d) => (active?.task_id ? getTask(d, active.task_id) : null), [active?.task_id]);
  const focusSeconds = useQuery(
    (d) => completedSessionsBetween(d, ...dayRange(today)).reduce((sum, session) => sum + session.duration_seconds, 0),
    [today],
  );
  const minutes = Math.round(focusSeconds / 60);
  const suggestion = tasks.find((task) => !task.completed);

  return (
    <Card testID="focus-card" className="gap-stack border-white/10 bg-card/60 p-pad">
      <View className="flex-row items-center justify-between gap-stack">
        <View className="flex-row items-center gap-tight">
          <Icon as={Timer} className="text-primary" />
          <Text className="font-semibold">Focus</Text>
        </View>
        <Text className="shrink text-sm text-muted-foreground" numberOfLines={1}>
          {minutes ? `${formatDuration(minutes)} aujourd’hui` : 'Aucune session aujourd’hui'}
        </Text>
      </View>

      {active ? (
        <Pressable
          role="button"
          accessibilityLabel="Voir la session en cours"
          onPress={() => router.navigate('/focus')}
          className="flex-row items-center gap-stack rounded-xl bg-primary/10 p-pad active:bg-primary/20"
        >
          <View className="flex-1 gap-1">
            <Text className="text-xs font-semibold uppercase tracking-wider text-primary">
              {active.paused_at != null ? 'En pause' : 'Session en cours'}
            </Text>
            {activeTask ? <Text numberOfLines={1}>{activeTask.title}</Text> : null}
          </View>
          {active.paused_at != null ? (
            <Text className="font-display text-2xl">{formatClock(remainingMs(active, Date.now()))}</Text>
          ) : (
            <Countdown
              to={endsAt(active)}
              variant="inline"
              size="sm"
              units={['minutes', 'seconds']}
              accessibilityLabel="Temps restant de la session"
              onComplete={() => completeDueSession(db)}
            />
          )}
        </Pressable>
      ) : (
        <>
          {suggestion ? (
            <Text className="text-sm text-muted-foreground" numberOfLines={2}>
              Priorité suggérée : <Text className="text-sm font-semibold">{suggestion.title}</Text>
            </Text>
          ) : null}
          {/* Un seul bouton principal à l'écran : celui-ci passe au second plan sans priorité à suggérer. */}
          <Button
            testID="start-focus"
            variant={suggestion ? 'default' : 'secondary'}
            className={suggestion ? undefined : 'border border-white/10'}
            onPress={() =>
              router.navigate(suggestion ? { pathname: '/focus', params: { taskId: String(suggestion.id) } } : '/focus')
            }
          >
            <Icon as={Play} size={18} />
            <Text>Lancer une session</Text>
          </Button>
        </>
      )}
    </Card>
  );
}
