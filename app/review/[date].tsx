import { useLocalSearchParams, useRouter } from 'expo-router';
import Check from 'lucide-react-native/icons/check';
import { StyleSheet, Text, View } from 'react-native';
import { DaymarkCTA } from '@/components/daymark/cta';
import { DaymarkField } from '@/components/daymark/field';
import { Reveal } from '@/components/daymark/motion';
import { DaymarkScreen, ScreenHeader } from '@/components/daymark/screen';
import { MoodSelector } from '@/components/journal/mood';
import { REVIEW_MAX } from '@/constants';
import { useDailyReview } from '@/hooks/use-daily-review';
import { dm, space, type } from '@/theme/daymark';
import { formatLongDate } from '@/utils/dates';

const SAVE = 'Enregistrer mon bilan';
const SAVED = { pending: 'Enregistrement…', draft: 'Brouillon enregistré', completed: 'Bilan complété' } as const;

/** 11 — Daily Review Editor (`/review/AAAA-MM-JJ`) : le bilan d'un jour, à écrire, relire ou modifier. */
export default function ReviewEditor() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const router = useRouter();
  const review = useDailyReview(date ?? '');
  const { fields, set } = review;
  const header = <ScreenHeader section="JOURNAL" onBack={() => router.back()} />;

  if (!review.valid)
    return (
      <DaymarkScreen variant="journal" header={header}>
        <Text style={type.heading}>Ce bilan n’existe pas.</Text>
      </DaymarkScreen>
    );

  const questions = review.isToday
    ? ['Qu’as-tu accompli aujourd’hui ?', 'Que pourrais-tu améliorer demain ?']
    : ['Qu’as-tu accompli ce jour-là ?', 'Que voulais-tu améliorer ensuite ?'];
  const notice =
    review.saved || !review.complete ? (
      <View style={styles.status}>
        {review.saved ? (
          <View style={styles.statusRow}>
            {review.saved !== 'pending' ? <Check size={13} color={dm.lavender} strokeWidth={2.6} /> : null}
            <Text style={styles.statusText}>{SAVED[review.saved]}</Text>
          </View>
        ) : null}
        {!review.complete ? <Text style={styles.hint}>Réponds aux deux questions pour enregistrer ton bilan.</Text> : null}
      </View>
    ) : null;

  return (
    <DaymarkScreen
      testID="review-editor"
      variant="journal"
      header={header}
      error={review.failure}
      notice={notice}
      keyboardAction={{ label: SAVE, onPress: review.save, disabled: !review.complete }}
      footer={<DaymarkCTA testID="review-save" label={SAVE} disabled={!review.complete} state={review.state} feedback="none" onPress={review.save} />}
    >
      <Reveal style={styles.intro}>
        <Text style={type.eyebrow}>{formatLongDate(date, review.today)}</Text>
        <Text style={type.displayMedium} role="heading" maxFontSizeMultiplier={1.25}>
          {review.isToday ? 'Ton bilan du jour.' : 'Ton bilan.'}
        </Text>
      </Reveal>

      <Reveal index={1}>
        <DaymarkField
          testID="review-accomplishment"
          label="01 / LOOK BACK"
          accessibilityLabel={questions[0]}
          value={fields.accomplishment}
          onChangeText={set.accomplishment}
          placeholder="Aujourd’hui, je suis fier d’avoir..."
          maxLength={REVIEW_MAX}
          multiline
          minHeight={150}
        >
          <Question title={questions[0]} description="Prends le temps de reconnaître ce que tu as réussi à faire, même les petites choses." />
        </DaymarkField>
      </Reveal>

      <Reveal index={2}>
        <DaymarkField
          testID="review-improvement"
          label="02 / LOOK FORWARD"
          accessibilityLabel={questions[1]}
          value={fields.improvement}
          onChangeText={set.improvement}
          placeholder="Demain, je pourrais..."
          maxLength={REVIEW_MAX}
          multiline
          minHeight={150}
        >
          <Question title={questions[1]} description="Identifie une petite chose que tu aimerais faire différemment." />
        </DaymarkField>
      </Reveal>

      <Reveal index={3} style={styles.mood}>
        <Text style={styles.moodTitle} role="heading" maxFontSizeMultiplier={1.3}>
          Comment s’est passée ta journée ? <Text style={styles.optional}>· facultatif</Text>
        </Text>
        <MoodSelector value={fields.mood} onChange={set.mood} />
      </Reveal>
    </DaymarkScreen>
  );
}

function Question({ title, description }: { title: string; description: string }) {
  return (
    <View style={styles.question}>
      <Text style={styles.questionTitle} role="heading" maxFontSizeMultiplier={1.3}>
        {title}
      </Text>
      <Text style={type.caption}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  intro: { gap: space.xs },
  question: { gap: space.xxs, marginBottom: space.xxs },
  questionTitle: { ...type.heading, fontSize: 21, lineHeight: 27, letterSpacing: -0.5 },
  mood: { gap: space.sm },
  moodTitle: { ...type.heading, fontSize: 17, lineHeight: 23 },
  optional: { ...type.caption, color: dm.textMuted },
  status: { alignItems: 'center', gap: 2 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  statusText: { ...type.caption, fontSize: 12.5, color: dm.textSecondary },
  hint: { ...type.caption, fontSize: 12.5, color: dm.textMuted, textAlign: 'center' },
});
