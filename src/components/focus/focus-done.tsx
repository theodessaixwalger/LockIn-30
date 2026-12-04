import { useSQLiteContext } from 'expo-sqlite';
import Check from 'lucide-react-native/icons/check';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import Play from 'lucide-react-native/icons/play';
import Sparkles from 'lucide-react-native/icons/sparkles';
import { View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { CONTINUE_MINUTES } from '@/constants';
import { getTask, setTaskCompleted } from '@/database/repositories/tasks';
import { useQuery } from '@/hooks/use-query';
import type { FocusSession } from '@/types';
import { formatDuration } from '@/utils/dates';

/** Fin de session. Après le Mode secours : un encouragement et l'option de continuer. Sinon : cocher la priorité travaillée. */
export function FocusDone({
  session,
  onContinue,
  onNew,
  onHome,
}: {
  session: FocusSession;
  onContinue(): void;
  onNew(): void;
  onHome(): void;
}) {
  const db = useSQLiteContext();
  const task = useQuery((d) => (session.task_id ? getTask(d, session.task_id) : null), [session.task_id]);
  const rescue = session.rescue_action != null;
  const duration = formatDuration(session.duration_seconds / 60);
  return (
    <View testID="focus-done" className="flex-1 justify-center gap-section">
      <Animated.View entering={ZoomIn.springify().damping(14)} className="items-center">
        <View className="h-24 w-24 items-center justify-center rounded-full bg-primary/15">
          <Icon as={rescue ? Sparkles : CircleCheck} size={44} className="text-primary" />
        </View>
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(150).duration(400)} className="items-center gap-tight">
        <Text variant="h2" className="text-center">
          {rescue ? 'Tu as démarré. C’est le plus dur.' : 'Session terminée'}
        </Text>
        <Text className="text-center text-muted-foreground">
          {rescue
            ? `${duration} de concentration, c’est fait. Arrête-toi là ou continue sur ta lancée.`
            : task
              ? `${duration} de focus sur « ${task.title} ».`
              : `${duration} de focus en plus dans ta journée.`}
        </Text>
      </Animated.View>
      <View className="gap-tight">
        {rescue ? (
          <Button testID="focus-continue" size="lg" onPress={onContinue}>
            <Icon as={Play} size={18} />
            <Text>Continuer {CONTINUE_MINUTES} min</Text>
          </Button>
        ) : (
          <Button testID="focus-new" size="lg" onPress={onNew}>
            <Text>Nouvelle session</Text>
          </Button>
        )}
        {!rescue && task ? (
          task.completed ? (
            <View testID="focus-task-checked" className="min-h-14 flex-row items-center justify-center gap-2">
              <Icon as={Check} size={18} className="text-primary" />
              <Text className="text-primary">Priorité cochée. Bien joué.</Text>
            </View>
          ) : (
            <Button
              testID="focus-task-done"
              size="lg"
              variant="secondary"
              className="border border-white/10"
              onPress={() => setTaskCompleted(db, task.id, true)}
            >
              <Icon as={Check} size={18} className="text-primary" />
              <Text>Marquer comme faite</Text>
            </Button>
          )
        ) : null}
        <Button testID="focus-home" size="lg" variant="secondary" className="border border-white/10" onPress={onHome}>
          <Text>Retour à l’accueil</Text>
        </Button>
      </View>
    </View>
  );
}
