import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Chip, StatusBadge } from '@/components/daymark/controls';
import { DaymarkCTA } from '@/components/daymark/cta';
import { GlassSurface } from '@/components/daymark/glass';
import { ReflectionLoop } from '@/components/daymark/illustrations/method';
import { Reveal, usePressScale } from '@/components/daymark/motion';
import { SectionTitle, TabScreen } from '@/components/daymark/screen';
import { MOOD_ICONS } from '@/components/journal/mood';
import { MOOD_LABELS } from '@/constants';
import { listReviews } from '@/database/repositories/reviews';
import { useQuery } from '@/hooks/use-query';
import { useToday } from '@/hooks/use-today';
import { monthsOf, preview, wasEdited } from '@/services/journalService';
import { dm, gutter, radius, space, type } from '@/theme/daymark';
import type { Review } from '@/types';
import { dayKey, formatLongDate, formatMonth } from '@/utils/dates';

/** 11 — Daily Journal : le bilan du jour, puis toutes les réflexions, de la plus récente à la plus ancienne. */
export default function Journal() {
  const router = useRouter();
  const today = useToday();
  // shortcut: liste complète dans un ScrollView ; passer à une FlatList au-delà de quelques centaines de bilans.
  const reviews = useQuery(listReviews, []);
  const [month, setMonth] = useState<string | null>(null);
  const months = monthsOf(reviews);
  const shown = month && months.includes(month) ? reviews.filter((review) => review.review_date.startsWith(month)) : reviews;
  const todayReview = reviews.find((review) => review.review_date === today);
  const done = todayReview?.status === 'completed';
  const open = (date: string) => router.push(`/review/${date}`);

  return (
    <TabScreen testID="journal">
      <Reveal style={styles.header}>
        <Text style={type.eyebrow}>YOUR PERSONAL SPACE</Text>
        <Text style={type.displayLarge} role="heading" maxFontSizeMultiplier={1.2}>
          Ton journal.
        </Text>
      </Reveal>

      <Reveal index={1}>
        <GlassSurface style={styles.today} testID="journal-today">
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.todayLight]} />
          <View style={styles.todayTop}>
            <View style={styles.todayText}>
              <Text style={styles.label}>TODAY’S REFLECTION</Text>
              <Text style={styles.todayTitle} maxFontSizeMultiplier={1.3}>
                Prends un moment pour toi.
              </Text>
              <Text style={type.caption}>Chaque journée a quelque chose à t’apprendre.</Text>
            </View>
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <ReflectionLoop size={104} delay={160} />
            </View>
          </View>
          <View style={styles.todayStatus} accessible accessibilityLabel={`Bilan du jour : ${done ? 'complété' : 'à compléter'}`}>
            <Text style={styles.label}>BILAN DU JOUR</Text>
            <StatusBadge label={done ? 'Complété' : 'À compléter'} done={done} />
          </View>
          <DaymarkCTA
            testID="journal-write"
            compact
            label={done ? 'Relire mon bilan' : todayReview ? 'Reprendre mon bilan' : 'Écrire mon bilan'}
            onPress={() => open(today)}
          />
        </GlassSurface>
      </Reveal>

      <Reveal index={2} style={styles.section}>
        <SectionTitle
          title="Historique"
          right={reviews.length ? <Text style={styles.count}>{`${reviews.length} réflexion${reviews.length > 1 ? 's' : ''}`}</Text> : null}
        />
        {months.length > 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filter}>
            <View style={styles.filterRow} role="radiogroup" accessibilityLabel="Filtrer par mois">
              <Chip label="Tout" selected={!month || !months.includes(month)} onPress={() => setMonth(null)} testID="journal-month-all" />
              {months.map((key) => (
                <Chip key={key} label={formatMonth(key)} selected={month === key} onPress={() => setMonth(key)} testID={`journal-month-${key}`} />
              ))}
            </View>
          </ScrollView>
        ) : null}
        {reviews.length ? (
          shown.map((review) => <Entry key={review.id} review={review} today={today} onOpen={() => open(review.review_date)} />)
        ) : (
          <GlassSurface style={styles.empty}>
            <Text style={type.heading}>Ton histoire commence ici.</Text>
            <Text style={type.caption}>Chaque réflexion est une nouvelle occasion de mieux te comprendre.</Text>
            <View style={styles.emptyCta}>
              <DaymarkCTA testID="journal-first" compact label="Écrire mon premier bilan" onPress={() => open(today)} />
            </View>
          </GlassSurface>
        )}
      </Reveal>
    </TabScreen>
  );
}

/** Une réflexion : date, aperçu de la première réponse, humeur, brouillon ou modifiée ; la toucher l'ouvre. */
function Entry({ review, today, onOpen }: { review: Review; today: string; onOpen(): void }) {
  const press = usePressScale(0.98);
  const Mood = review.mood ? MOOD_ICONS[review.mood] : null;
  const date = formatLongDate(review.review_date, today);
  const draft = review.status === 'draft';
  const edited = wasEdited(review) ? `Modifié le ${formatLongDate(dayKey(new Date(review.updated_at)), today).toLowerCase()}` : null;
  const summary = [
    `Bilan du ${date.toLowerCase()}`,
    draft ? 'brouillon' : null,
    review.mood ? `humeur : ${MOOD_LABELS[review.mood].toLowerCase()}` : null,
    edited?.toLowerCase(),
  ];
  return (
    <Animated.View style={press.style}>
      <Pressable
        testID={`review-${review.review_date}`}
        role="button"
        accessibilityLabel={summary.filter(Boolean).join(', ')}
        accessibilityHint="Ouvre la réflexion pour la relire ou la modifier"
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        onPress={onOpen}
      >
        <GlassSurface style={styles.entry}>
          <View style={styles.entryHead}>
            <Text style={styles.entryDate} numberOfLines={1}>
              {date}
            </Text>
            {draft ? <StatusBadge label="Brouillon" /> : null}
            {Mood && review.mood ? (
              <View style={styles.mood}>
                <Mood size={15} color={dm.lavender} strokeWidth={1.9} />
                <Text style={styles.moodText}>{MOOD_LABELS[review.mood]}</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.preview} numberOfLines={2}>
            {preview(review.accomplishment || review.improvement)}
          </Text>
          {edited ? <Text style={styles.edited}>{edited}</Text> : null}
        </GlassSurface>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  header: { gap: space.xs },
  today: { padding: space.lg, gap: space.md, borderRadius: radius.xl },
  todayLight: {
    borderRadius: radius.xl,
    backgroundImage: 'radial-gradient(circle at 88% 22%, rgba(151,133,255,0.2) 0%, rgba(151,133,255,0) 58%)',
  },
  todayTop: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  todayText: { flex: 1, gap: space.xs },
  label: { ...type.eyebrow, fontSize: 10, letterSpacing: 1.8, color: dm.textMuted },
  todayTitle: { ...type.heading, fontSize: 21, lineHeight: 26, letterSpacing: -0.5 },
  todayStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  section: { gap: space.sm },
  count: { ...type.caption, color: dm.textMuted },
  // La rangée de filtres va d'un bord à l'autre de l'écran.
  filterScroll: { marginHorizontal: -gutter },
  filter: { paddingHorizontal: gutter },
  filterRow: { flexDirection: 'row', gap: space.xs },
  entry: { padding: space.md, gap: space.xs, borderRadius: radius.lg },
  entryHead: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  entryDate: { ...type.heading, fontSize: 15, flex: 1 },
  mood: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  moodText: { ...type.caption, fontSize: 12.5, color: dm.lavender },
  preview: { ...type.body, fontSize: 14.5, lineHeight: 21 },
  edited: { ...type.caption, fontSize: 12, color: dm.textMuted },
  empty: { padding: space.lg, gap: space.xs, borderRadius: radius.lg },
  emptyCta: { marginTop: space.md },
});
