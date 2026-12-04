import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Trash2 from 'lucide-react-native/icons/trash-2';
import { useState } from 'react';
import { Alert } from 'react-native';
import { Field } from '@/components/atlas/panelui/field/field';
import { Sheet } from '@/components/layout/sheet';
import { Button } from '@/components/ui/button';
import { ChoiceChips } from '@/components/ui/choice-chips';
import { DateTimeField } from '@/components/ui/date-time-field';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { CATEGORY_LABELS, TASK_DURATIONS } from '@/constants';
import { deleteTask, getTask, saveTask } from '@/database/repositories/tasks';
import { useToday } from '@/hooks/use-today';
import { parseMinutes, TITLE_MAX, type TaskErrors } from '@/services/taskService';
import type { Category } from '@/types';
import { dayKey, parseDay } from '@/utils/dates';

const CATEGORIES = (Object.keys(CATEGORY_LABELS) as Category[]).map((value) => ({ value, label: CATEGORY_LABELS[value] }));
const DURATIONS = [...TASK_DURATIONS.map((m) => ({ value: String(m), label: `${m} min` })), { value: 'custom', label: 'Personnalisée' }];

/** Création (`/task/new`) ou modification (`/task/<id>`) d'une priorité. */
export default function TaskForm() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const today = useToday();
  const isNew = id === 'new';
  // Lue une fois : après une suppression, le formulaire garde son contenu le temps de se fermer.
  const [task] = useState(() => (isNew ? null : getTask(db, Number(id))));

  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [category, setCategory] = useState<Category>(task?.category ?? 'studies');
  const preset = task && !TASK_DURATIONS.includes(task.estimated_duration) ? 'custom' : String(task?.estimated_duration ?? 30);
  const [duration, setDuration] = useState(preset);
  const [customMinutes, setCustomMinutes] = useState(preset === 'custom' ? String(task?.estimated_duration) : '');
  const [date, setDate] = useState(task?.task_date ?? today);
  const [errors, setErrors] = useState<TaskErrors>({});

  // Lien vers une priorité supprimée ou inexistante.
  if (!isNew && !task)
    return (
      <Sheet title="Priorité">
        <Text className="text-muted-foreground">Cette priorité n’existe plus.</Text>
      </Sheet>
    );

  const save = () => {
    const estimatedDuration = duration === 'custom' ? parseMinutes(customMinutes) : Number(duration);
    const result = saveTask(db, { title, description, category, estimatedDuration, date }, today, task);
    if (Object.keys(result).length) setErrors(result);
    else router.back();
  };

  const confirmDelete = () =>
    Alert.alert('Supprimer cette priorité ?', 'Elle disparaîtra de ta journée. Cette action est définitive.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          router.back();
          if (task) deleteTask(db, task.id);
        },
      },
    ]);

  return (
    <Sheet title={isNew ? 'Nouvelle priorité' : 'Modifier la priorité'}>
      <Field invalid={!!errors.title}>
        <Field.Label isRequired>Titre</Field.Label>
        <Input
          testID="task-title"
          value={title}
          onChangeText={(text) => {
            setTitle(text);
            setErrors((e) => ({ ...e, title: undefined }));
          }}
          placeholder="Ex. : réviser le chapitre 3 de marketing"
          maxLength={TITLE_MAX}
          autoFocus={isNew}
          returnKeyType="done"
          accessibilityLabel="Titre"
          className="h-12 rounded-xl"
        />
        <Field.Error errors={errors.title ? [errors.title] : undefined} />
      </Field>

      <Field>
        <Field.Label>Description (facultatif)</Field.Label>
        <Textarea
          testID="task-description"
          value={description}
          onChangeText={setDescription}
          placeholder="Ce qui t’aidera à t’y mettre."
          maxLength={500}
          accessibilityLabel="Description"
          className="min-h-24 rounded-xl"
        />
      </Field>

      <Field>
        <Field.Label>Catégorie</Field.Label>
        <ChoiceChips options={CATEGORIES} value={category} onChange={setCategory} accessibilityLabel="Catégorie" />
      </Field>

      <Field invalid={!!errors.estimatedDuration}>
        <Field.Label>Durée estimée</Field.Label>
        <ChoiceChips
          options={DURATIONS}
          value={duration}
          onChange={(value) => {
            setDuration(value);
            setErrors((e) => ({ ...e, estimatedDuration: undefined }));
          }}
          accessibilityLabel="Durée estimée"
        />
        {duration === 'custom' ? (
          <Input
            testID="task-custom-duration"
            value={customMinutes}
            onChangeText={setCustomMinutes}
            keyboardType="number-pad"
            placeholder="Minutes, ex. : 90"
            maxLength={3}
            accessibilityLabel="Durée en minutes"
            className="h-12 w-48 rounded-xl"
          />
        ) : null}
        <Field.Error errors={errors.estimatedDuration ? [errors.estimatedDuration] : undefined} />
      </Field>

      <Field invalid={!!errors.date}>
        <Field.Label>Jour</Field.Label>
        <DateTimeField
          mode="date"
          value={parseDay(date)}
          minimumDate={parseDay(today)}
          onChange={(value) => {
            setDate(dayKey(value));
            setErrors((e) => ({ ...e, date: undefined }));
          }}
          accessibilityLabel="Jour de la priorité"
        />
        <Field.Description>Une priorité prévue un autre jour s’affichera sur l’accueil ce jour-là.</Field.Description>
        <Field.Error errors={errors.date ? [errors.date] : undefined} />
      </Field>

      <Button testID="task-save" size="lg" onPress={save}>
        <Text>{isNew ? 'Ajouter la priorité' : 'Enregistrer'}</Text>
      </Button>
      {isNew ? null : (
        <Button testID="task-delete" variant="ghost" className="-mt-6" onPress={confirmDelete}>
          <Icon as={Trash2} size={18} className="text-destructive" />
          <Text className="text-destructive">Supprimer la priorité</Text>
        </Button>
      )}
    </Sheet>
  );
}
