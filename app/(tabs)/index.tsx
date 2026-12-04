import { useRouter } from 'expo-router';
import Info from 'lucide-react-native/icons/info';
import LifeBuoy from 'lucide-react-native/icons/life-buoy';
import NotebookPen from 'lucide-react-native/icons/notebook-pen';
import Plus from 'lucide-react-native/icons/plus';
import { View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';
import { Badge } from '@/components/atlas/panelui/badge/badge';
import { DayProgress } from '@/components/dashboard/day-progress';
import { FocusCard } from '@/components/dashboard/focus-card';
import { ShortcutCard } from '@/components/dashboard/shortcut-card';
import { TodayEmpty } from '@/components/dashboard/today-empty';
import { TodayHeader } from '@/components/dashboard/today-header';
import { Screen } from '@/components/layout/screen';
import { TaskCard } from '@/components/tasks/task-card';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { MAX_DAILY_TASKS } from '@/constants';
import { getProfile } from '@/database/repositories/profile';
import { getReview } from '@/database/repositories/reviews';
import { completedSessionsBetween } from '@/database/repositories/sessions';
import { listTasks } from '@/database/repositories/tasks';
import { useQuery } from '@/hooks/use-query';
import { useToday } from '@/hooks/use-today';
import { dayRange } from '@/utils/dates';

export default function Today() {
  const router = useRouter();
  const today = useToday();
  const profile = useQuery(getProfile, []);
  const tasks = useQuery((db) => listTasks(db, today), [today]);
  const reviewed = useQuery((db) => getReview(db, today) != null, [today]);
  const focused = useQuery((db) => completedSessionsBetween(db, ...dayRange(today)).length > 0, [today]);
  const done = tasks.filter((task) => task.completed).length;

  return (
    <Screen>
      <TodayHeader name={profile?.name || undefined} today={today} />

      {tasks.length ? (
        <>
          <DayProgress done={done} total={tasks.length} focused={focused} reviewed={reviewed} />
          <View className="gap-tight">
            <Text variant="h4" className="pt-tight">
              Tes priorités
            </Text>
            {tasks.map((task, i) => (
              <Animated.View key={task.id} entering={FadeInDown.delay(60 * i).duration(350)} layout={LinearTransition}>
                <TaskCard task={task} />
              </Animated.View>
            ))}
            {tasks.length < MAX_DAILY_TASKS ? (
              <Button
                testID="add-task"
                variant="outline"
                className="min-h-14 rounded-2xl border-dashed border-white/20 bg-transparent"
                onPress={() => router.push('/task/new')}
              >
                <Icon as={Plus} size={18} className="text-primary" />
                <Text>Ajouter une priorité</Text>
              </Button>
            ) : (
              <View testID="task-limit" className="flex-row gap-tight rounded-2xl bg-primary/10 p-pad">
                <Icon as={Info} size={18} className="mt-0.5 text-primary" />
                <Text className="flex-1 text-sm text-muted-foreground">
                  Tu as tes {MAX_DAILY_TASKS} priorités du jour : c’est le maximum, volontairement. Mieux vaut trois choses faites que
                  dix commencées.
                </Text>
              </View>
            )}
          </View>
        </>
      ) : (
        <TodayEmpty planningTime={profile?.planning_time} />
      )}

      <FocusCard today={today} tasks={tasks} />
      <ShortcutCard
        testID="open-rescue"
        icon={LifeBuoy}
        title="Du mal à démarrer ?"
        text="Active le Mode secours."
        onPress={() => router.push('/rescue')}
      />
      <ShortcutCard
        testID="open-review"
        icon={NotebookPen}
        title="Bilan du jour"
        text={reviewed ? 'Relis-le ou complète-le.' : 'Deux questions, deux minutes.'}
        aside={
          <Badge variant={reviewed ? 'default' : 'outline'} size="sm" className="self-center rounded-full px-2">
            {reviewed ? 'Fait' : 'À faire'}
          </Badge>
        }
        onPress={() => router.push(`/review/${today}`)}
      />
    </Screen>
  );
}
