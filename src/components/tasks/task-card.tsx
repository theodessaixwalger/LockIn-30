import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import type { LucideIcon } from 'lucide-react-native';
import Briefcase from 'lucide-react-native/icons/briefcase';
import Dumbbell from 'lucide-react-native/icons/dumbbell';
import GraduationCap from 'lucide-react-native/icons/graduation-cap';
import Heart from 'lucide-react-native/icons/heart';
import LifeBuoy from 'lucide-react-native/icons/life-buoy';
import Sparkles from 'lucide-react-native/icons/sparkles';
import Timer from 'lucide-react-native/icons/timer';
import { Pressable, View } from 'react-native';
import { Card } from '@/components/atlas/panelui/card/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { CATEGORY_LABELS } from '@/constants';
import { setTaskCompleted } from '@/database/repositories/tasks';
import { surface } from '@/lib/theme';
import { cn } from '@/lib/utils';
import type { Category, Task } from '@/types';
import { formatDuration } from '@/utils/dates';

/** Pastille de catégorie, comme les icônes teintées de la démo « habitudes » du thème Saas premium UI. */
const CATEGORY_LOOK: Record<Category, { icon: LucideIcon; color: string }> = {
  studies: { icon: GraduationCap, color: '#5f84ff' },
  work: { icon: Briefcase, color: '#d97757' },
  personal: { icon: Heart, color: '#7c6ff0' },
  sport: { icon: Dumbbell, color: '#0ea5e9' },
  other: { icon: Sparkles, color: '#a1a1aa' },
};

export function TaskCard({ task }: { task: Task }) {
  const db = useSQLiteContext();
  const router = useRouter();
  const done = task.completed === 1;
  const id = String(task.id);
  const look = CATEGORY_LOOK[task.category];

  return (
    <Card testID={`task-${task.id}`} className="gap-3 p-pad shadow-none" style={surface.card}>
      <View className="flex-row items-center gap-3">
        <View className="h-11 w-11 items-center justify-center rounded-lg" style={{ backgroundColor: `${look.color}1f` }}>
          <look.icon size={20} color={look.color} />
        </View>
        {/* Toucher le texte ouvre la modification. */}
        <Pressable
          testID={`task-${task.id}-edit`}
          role="button"
          accessibilityLabel={[task.title, task.description, CATEGORY_LABELS[task.category], formatDuration(task.estimated_duration)]
            .filter(Boolean)
            .join('. ')}
          accessibilityHint="Modifier la priorité"
          onPress={() => router.push(`/task/${id}`)}
          className="flex-1 gap-1 active:opacity-70"
        >
          <Text className={cn('font-semibold leading-5', done && 'text-muted-foreground line-through')}>{task.title}</Text>
          {task.description ? (
            <Text className="text-sm text-muted-foreground" numberOfLines={2}>
              {task.description}
            </Text>
          ) : null}
          <Text className="text-xs text-muted-foreground">
            {CATEGORY_LABELS[task.category]} · {formatDuration(task.estimated_duration)}
          </Text>
        </Pressable>
        <Checkbox
          testID={`task-${task.id}-check`}
          checked={done}
          onCheckedChange={(checked) => setTaskCompleted(db, task.id, checked)}
          accessibilityLabel={done ? `Marquer « ${task.title} » comme à faire` : `Marquer « ${task.title} » comme faite`}
          className="size-7 rounded-full border-2 border-input active:scale-90"
          checkedClassName="border-[#22c55e]"
          indicatorClassName="rounded-full bg-[#22c55e]"
          iconClassName="text-white"
          iconSize={15}
        />
      </View>
      {done ? null : (
        <View className="flex-row gap-2 pl-14">
          <Button
            testID={`task-${task.id}-focus`}
            size="sm"
            variant="ghost"
            hitSlop={4}
            className="min-h-9 bg-accent px-3.5 active:bg-accent/70"
            onPress={() => router.navigate({ pathname: '/focus', params: { taskId: id } })}
          >
            <Icon as={Timer} size={16} className="text-brand" />
            <Text className="text-brand">Focus</Text>
          </Button>
          <Button
            testID={`task-${task.id}-rescue`}
            size="sm"
            variant="ghost"
            hitSlop={4}
            className="min-h-9 px-3"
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
