import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FocusDone } from '@/components/focus/focus-done';
import { FocusRunning } from '@/components/focus/focus-running';
import { FocusSetup } from '@/components/focus/focus-setup';
import { AmbientBackground } from '@/components/layout/ambient-background';
import { TAB_BAR_HEIGHT } from '@/components/layout/glass-tab-bar';
import { Screen } from '@/components/layout/screen';
import { Text } from '@/components/ui/text';
import { CONTINUE_MINUTES } from '@/constants';
import { getActiveSession, getSession, startSession } from '@/database/repositories/sessions';
import { listTasks } from '@/database/repositories/tasks';
import { useQuery } from '@/hooks/use-query';
import { useToday } from '@/hooks/use-today';

export default function FocusScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const today = useToday();
  const { taskId: taskParam } = useLocalSearchParams<{ taskId?: string }>();
  const active = useQuery(getActiveSession, []);
  const tasks = useQuery((d) => listTasks(d, today).filter((task) => !task.completed), [today]);
  const [taskId, setTaskId] = useState('none');
  // La dernière session affichée : une fois terminée, elle laisse place à l'écran de réussite.
  const [shownId, setShownId] = useState<number | null>(null);
  const shown = useQuery((d) => (shownId ? getSession(d, shownId) : null), [shownId]);

  useEffect(() => {
    if (active) setShownId(active.id);
  }, [active?.id]);

  // Ouvert depuis une priorité : la présélectionner, puis vider le paramètre pour qu'un prochain passage compte aussi.
  useEffect(() => {
    if (!taskParam) return;
    setTaskId(taskParam);
    setShownId((id) => (active ? id : null));
    router.setParams({ taskId: undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskParam]);

  const start = (minutes: number) => {
    // Une priorité supprimée ou cochée entre-temps n'est plus proposée : ne pas la lier.
    const task = tasks.find((t) => String(t.id) === taskId);
    startSession(db, { minutes, taskId: task?.id ?? null });
  };

  const finished = !active && shown?.status === 'completed' ? shown : null;
  if (finished)
    return (
      <View className="flex-1 bg-background">
        <AmbientBackground />
        <View className="flex-1 px-gutter" style={{ paddingTop: insets.top, paddingBottom: insets.bottom + TAB_BAR_HEIGHT + 24 }}>
          <FocusDone
            session={finished}
            onContinue={() => startSession(db, { minutes: CONTINUE_MINUTES, taskId: finished.task_id })}
            onNew={() => setShownId(null)}
            onHome={() => {
              setShownId(null);
              router.navigate('/');
            }}
          />
        </View>
      </View>
    );

  return (
    <Screen>
      <View className="gap-1">
        <Text variant="h2">Focus</Text>
        <Text className="text-muted-foreground">
          {active ? 'Une seule chose à la fois. Le reste attendra.' : 'Choisis une durée, puis lance-toi.'}
        </Text>
      </View>
      {active ? (
        <FocusRunning session={active} />
      ) : (
        <FocusSetup tasks={tasks} taskId={taskId} onTaskChange={setTaskId} onStart={start} />
      )}
    </Screen>
  );
}
