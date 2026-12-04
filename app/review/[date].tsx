import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Field } from '@/components/atlas/panelui/field/field';
import { Sheet } from '@/components/layout/sheet';
import { Button } from '@/components/ui/button';
import { ChoiceChips } from '@/components/ui/choice-chips';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { MOOD_LABELS } from '@/constants';
import { getReview, saveReview } from '@/database/repositories/reviews';
import { useToday } from '@/hooks/use-today';
import type { Mood } from '@/types';
import { formatLongDate } from '@/utils/dates';

const MOODS = (Object.keys(MOOD_LABELS) as Mood[]).map((value) => ({ value, label: MOOD_LABELS[value] }));

/** Bilan d'un jour (`/review/AAAA-MM-JJ`) : création ou modification, un seul par jour. */
export default function ReviewForm() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const today = useToday();
  // Le paramètre vient d'une URL : un jour bien formé, pas dans le futur.
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(date ?? '') && date <= today;
  const [review] = useState(() => (valid ? getReview(db, date) : null));
  const [mood, setMood] = useState<Mood | undefined>(review?.mood ?? undefined);
  const [accomplishment, setAccomplishment] = useState(review?.accomplishment ?? '');
  const [improvement, setImprovement] = useState(review?.improvement ?? '');
  const [error, setError] = useState<string>();

  if (!valid)
    return (
      <Sheet title="Bilan">
        <Text className="text-muted-foreground">Ce bilan n’existe pas.</Text>
      </Sheet>
    );

  const isToday = date === today;
  const save = () => {
    if (!accomplishment.trim() && !improvement.trim()) return setError('Réponds au moins à l’une des deux questions.');
    saveReview(db, date, { accomplishment, improvement, mood: mood ?? null });
    router.back();
  };

  return (
    <Sheet title={isToday ? 'Bilan du jour' : 'Bilan'} subtitle={formatLongDate(date, today)}>
      <Field>
        <Field.Label>Comment s’est passée ta journée ? (facultatif)</Field.Label>
        <ChoiceChips
          options={MOODS}
          value={mood}
          onChange={setMood}
          accessibilityLabel="Humeur de la journée"
          itemClassName="min-w-[40%] flex-1"
        />
      </Field>

      <Field invalid={!!error}>
        <Field.Label>{isToday ? 'Qu’as-tu accompli aujourd’hui ?' : 'Qu’as-tu accompli ce jour-là ?'}</Field.Label>
        <Textarea
          testID="review-accomplishment"
          value={accomplishment}
          onChangeText={(text) => {
            setAccomplishment(text);
            setError(undefined);
          }}
          placeholder="Même une petite victoire compte."
          maxLength={1000}
          accessibilityLabel="Ce que tu as accompli"
          className="min-h-28 rounded-xl"
        />
      </Field>

      <Field invalid={!!error}>
        <Field.Label>{isToday ? 'Que pourrais-tu améliorer demain ?' : 'Que voulais-tu améliorer ensuite ?'}</Field.Label>
        <Textarea
          testID="review-improvement"
          value={improvement}
          onChangeText={(text) => {
            setImprovement(text);
            setError(undefined);
          }}
          placeholder="Une seule chose, concrète."
          maxLength={1000}
          accessibilityLabel="Ce que tu pourrais améliorer demain"
          className="min-h-28 rounded-xl"
        />
        <Field.Error errors={error ? [error] : undefined} />
      </Field>

      <Button testID="review-save" size="lg" onPress={save}>
        <Text>Enregistrer le bilan</Text>
      </Button>
    </Sheet>
  );
}
