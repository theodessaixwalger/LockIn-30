import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Clock from 'lucide-react-native/icons/clock';
import LifeBuoy from 'lucide-react-native/icons/life-buoy';
import Pencil from 'lucide-react-native/icons/pencil';
import Timer from 'lucide-react-native/icons/timer';
import { Pressable, View } from 'react-native';
import { Badge } from '@/components/atlas/panelui/badge/badge';
import { Card } from '@/components/atlas/panelui/card/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { CATEGORY_LABELS } from '@/constants';
import { setTaskCompleted } from '@/database/repositories/tasks';
import { cn } from '@/lib/utils';
import type { Task } from '@/types';
import { formatDuration } from '@/utils/dates';

export function TaskCard({ task }: { task: Task }) {
  const db = useSQLiteContext();
  const router = useRouter();
  const done = task.completed === 1;
  const id = String(task.id);

  return (
    <Card testID={`task-${task.id}`} className="gap-3 border-white/10 bg-card/60 p-pad">
      <View className="flex-row items-start gap-3">
        <Checkbox
          testID={`task-${task.id}-check`}
          checked={done}
          onCheckedChange={(checked) => setTaskCompleted(db, task.id, checked)}
          accessibilityLabel={done ? `Marquer « ${task.title} » comme à faire` : `Marquer « ${task.title} » comme faite`}
          className={cn('mt-0.5 size-6 rounded-md border-2', done ? 'border-primary' : 'border-muted-foreground/70')}
        />
        {/* Toucher le texte ouvre la modification. */}
        <Pressable
          testID={`task-${task.id}-edit`}
          role="button"
          accessibilityLabel={[task.title, task.description, CATEGORY_LABELS[task.category], formatDuration(task.estimated_duration)]
            .filter(Boolean)
            .join('. ')}
          accessibilityHint="Modifier la priorité"
          onPress={() => router.push(`/task/${id}`)}
          className="flex-1 flex-row items-start gap-2 active:opacity-70"
        >
          <View className="flex-1 gap-1.5">
            <Text className={cn('text-base font-semibold', done && 'text-muted-foreground line-through')}>{task.title}</Text>
            {task.description ? (
              <Text className="text-sm text-muted-foreground" numberOfLines={2}>
                {task.description}
              </Text>
            ) : null}
            <View className="flex-row flex-wrap items-center gap-3">
              <Badge variant="secondary" size="sm" className="rounded-full px-2">
                {CATEGORY_LABELS[task.category]}
              </Badge>
              <View className="flex-row items-center gap-1">
                <Icon as={Clock} size={14} className="text-muted-foreground" />
                <Text className="text-xs text-muted-foreground">{formatDuration(task.estimated_duration)}</Text>
              </View>
            </View>
          </View>
          <Icon as={Pencil} size={16} className="mt-1 text-muted-foreground" />
        </Pressable>
      </View>
      {done ? null : (
        <View className="flex-row gap-2 pl-9">
          <Button
            testID={`task-${task.id}-focus`}
            size="sm"
            variant="ghost"
            hitSlop={4}
            className="min-h-9 rounded-full bg-primary/15 px-3.5 active:bg-primary/25"
            onPress={() => router.navigate({ pathname: '/focus', params: { taskId: id } })}
          >
            <Icon as={Timer} size={16} className="text-primary" />
            <Text className="text-primary">Focus</Text>
          </Button>
          <Button
            testID={`task-${task.id}-rescue`}
            size="sm"
            variant="ghost"
            hitSlop={4}
            className="min-h-9 rounded-full px-3"
            onPress={() => router.push({ pathname: '/rescue', params: { taskId: id } })}
          >
            <Icon as={LifeBuoy} size={16} className="text-muted-foreground" />
            <Text className="text-muted-foreground">Bloqué ?</Text>
          </Button>
        </View>
      )}
    </Card>
  );
}
