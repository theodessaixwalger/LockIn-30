import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Timer from 'lucide-react-native/icons/timer';
import { useState } from 'react';
import { View } from 'react-native';
import { Card } from '@/components/atlas/panelui/card/card';
import { Field } from '@/components/atlas/panelui/field/field';
import { RadioGroup } from '@/components/atlas/panelui/radio-group/radio-group';
import { Sheet } from '@/components/layout/sheet';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { CATEGORY_LABELS, RESCUE_MINUTES } from '@/constants';
import { getActiveSession, startSession } from '@/database/repositories/sessions';
import { listTasks } from '@/database/repositories/tasks';
import { useQuery } from '@/hooks/use-query';
import { useToday } from '@/hooks/use-today';
import { surface } from '@/lib/theme';

/** Mode secours : choisir la tâche qui bloque, écrire la plus petite première action, lancer 5 minutes. */
export default function Rescue() {
  const db = useSQLiteContext();
  const router = useRouter();
  const today = useToday();
  const params = useLocalSearchParams<{ taskId?: string }>();
  const tasks = useQuery((d) => listTasks(d, today).filter((task) => !task.completed), [today]);
  // Lue à l'ouverture : la session lancée ici ne doit pas changer l'écran pendant qu'il se ferme.
  const [active] = useState(() => getActiveSession(db));
  const [taskId, setTaskId] = useState(params.taskId ?? (tasks[0] ? String(tasks[0].id) : 'none'));
  const [action, setAction] = useState('');
  const [error, setError] = useState<string>();

  const launch = () => {
    if (!action.trim()) return setError('Écris ta toute première action, même minuscule.');
    const task = tasks.find((t) => String(t.id) === taskId);
    startSession(db, { minutes: RESCUE_MINUTES, taskId: task?.id ?? null, rescueAction: action.trim() });
    router.dismissTo('/focus');
  };

  return (
    <Sheet title="Mode secours">
      <View className="gap-tight">
        <Text variant="h2">Rendons le démarrage plus facile.</Text>
        <Text className="text-muted-foreground">
          Tu procrastines ? Ça arrive à tout le monde. Choisis ce qui te bloque, puis la plus petite action possible pour t’y mettre.
        </Text>
      </View>

      {active ? (
        <Card className="gap-stack p-pad shadow-none" style={surface.card}>
          <Text>Une session de focus est déjà en cours. Termine-la ou arrête-la avant d’en lancer une autre.</Text>
          <Button onPress={() => router.dismissTo('/focus')}>
            <Text>Voir la session</Text>
          </Button>
        </Card>
      ) : (
        <>
          <Field>
            <Field.Label>Sur quoi bloques-tu ?</Field.Label>
            <RadioGroup variant="card" value={taskId} onValueChange={setTaskId} accessibilityLabel="Tâche qui te bloque">
              {tasks.map((task) => (
                <RadioGroup.Item
                  key={task.id}
                  value={String(task.id)}
                  label={task.title}
                  description={CATEGORY_LABELS[task.category]}
                  className="p-3"
                />
              ))}
              <RadioGroup.Item value="none" label="Autre chose" description="Une tâche hors de tes priorités du jour." className="p-3" />
            </RadioGroup>
          </Field>

          <Field invalid={!!error}>
            <Field.Label isRequired>Ta toute première action</Field.Label>
            <Field.Description>Si petite qu’elle tient en {RESCUE_MINUTES} minutes.</Field.Description>
            <Textarea
              testID="rescue-action"
              value={action}
              onChangeText={(text) => {
                setAction(text);
                setError(undefined);
              }}
              placeholder="Ex. : ouvrir mes notes de cours et lire les deux premières pages."
              maxLength={200}
              accessibilityLabel="Ta toute première action"
              className="min-h-24"
            />
            <Field.Error errors={error ? [error] : undefined} />
          </Field>

          <Button testID="rescue-start" size="lg" variant="accent" onPress={launch}>
            <Icon as={Timer} size={18} />
            <Text>Lancer {RESCUE_MINUTES} minutes</Text>
          </Button>
        </>
      )}
    </Sheet>
  );
}
