import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Play from 'lucide-react-native/icons/play';
import Timer from 'lucide-react-native/icons/timer';
import { Pressable, View } from 'react-native';
import { Countdown } from '@/components/atlas/panelui/countdown/countdown';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { StatusDot } from '@/components/ui/status-dot';
import { Text } from '@/components/ui/text';
import { completeDueSession, completedSessionsBetween, getActiveSession } from '@/database/repositories/sessions';
import { getTask } from '@/database/repositories/tasks';
import { useQuery } from '@/hooks/use-query';
import { surface } from '@/lib/theme';
import { endsAt, formatClock, remainingMs } from '@/services/focusService';
import type { Task } from '@/types';
import { dayRange, formatDuration } from '@/utils/dates';

/** Focus du jour, en bloc en relief : temps terminé aujourd'hui, session en cours, raccourci vers l'onglet Focus. */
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
  const paused = active?.paused_at != null;

  return (
    <View testID="focus-card" className="gap-stack rounded-3xl p-gutter" style={surface.block}>
      <View className="flex-row items-center justify-between gap-stack">
        <View className="flex-row items-center gap-tight">
          <Icon as={Timer} size={18} className="text-white/70" />
          <Text className="font-semibold text-white">Focus</Text>
        </View>
        <Text className="shrink text-sm text-white/55" numberOfLines={1}>
          {minutes ? `${formatDuration(minutes)} aujourd’hui` : 'Aucune session aujourd’hui'}
        </Text>
      </View>

      {active ? (
        <Pressable
          role="button"
          accessibilityLabel="Voir la session en cours"
          onPress={() => router.navigate('/focus')}
          className="flex-row items-center gap-stack rounded-2xl bg-white/[0.06] p-pad active:bg-white/10"
        >
          <View className="flex-1 gap-1.5">
            <View className="flex-row items-center gap-2">
              <StatusDot color={paused ? '#f59e0b' : '#22c55e'} live={!paused} />
              <Text className="text-xs font-semibold uppercase tracking-[0.6px] text-white/60">
                {paused ? 'En pause' : 'Session en cours'}
              </Text>
            </View>
            {activeTask ? (
              <Text numberOfLines={1} className="text-white">
                {activeTask.title}
              </Text>
            ) : null}
          </View>
          {paused ? (
            <Text className="text-3xl font-semibold tabular-nums text-white/60">{formatClock(remainingMs(active, Date.now()))}</Text>
          ) : (
            <Countdown
              to={endsAt(active)}
              variant="inline"
              size="md"
              inverse
              units={['minutes', 'seconds']}
              accessibilityLabel="Temps restant de la session"
              onComplete={() => completeDueSession(db)}
            />
          )}
        </Pressable>
      ) : (
        <>
          {suggestion ? (
            <Text className="text-sm text-white/60" numberOfLines={2}>
              Priorité suggérée : <Text className="text-sm font-semibold text-white">{suggestion.title}</Text>
            </Text>
          ) : null}
          {/* Le bleu est réservé au lancement suggéré ; sans priorité à suggérer, le bouton passe au second plan. */}
          <Button
            testID="start-focus"
            variant={suggestion ? 'accent' : 'ghost'}
            className={suggestion ? undefined : 'bg-white/10 active:bg-white/15'}
            onPress={() =>
              router.navigate(suggestion ? { pathname: '/focus', params: { taskId: String(suggestion.id) } } : '/focus')
            }
          >
            <Icon as={Play} size={18} className={suggestion ? undefined : 'text-white'} />
            <Text className={suggestion ? undefined : 'text-white'}>Lancer une session</Text>
          </Button>
        </>
      )}
    </View>
  );
}
