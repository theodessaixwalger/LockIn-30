import { useRouter } from 'expo-router';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import Check from 'lucide-react-native/icons/check';
import Circle from 'lucide-react-native/icons/circle';
import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { focusLabel } from '@/components/dashboard/cards';
import { Segmented, TextButton } from '@/components/daymark/controls';
import { DaymarkCTA } from '@/components/daymark/cta';
import { GlassButton, GlassSurface } from '@/components/daymark/glass';
import { PROGRESS_TONES, ProgressCore } from '@/components/daymark/illustrations/cores';
import { Reveal } from '@/components/daymark/motion';
import { SectionTitle, TabScreen } from '@/components/daymark/screen';
import { CalendarLegend, ConsistencyCalendar } from '@/components/progress/calendar';
import { FocusChart } from '@/components/progress/focus-chart';
import { useDayDetail, useProgress } from '@/hooks/use-progress';
import { preview } from '@/services/journalService';
import type { DayStats, Period } from '@/services/progressService';
import { dm, motion, radius, space, type } from '@/theme/daymark';
import { formatLongDate } from '@/utils/dates';

const PERIODS: { value: Period; label: string }[] = [
  { value: '7d', label: '7 jours' },
  { value: '30d', label: '30 jours' },
  { value: 'all', label: 'Tout' },
];

const percent = (rate: number | null) => (rate == null ? '—' : `${Math.round(rate * 100)} %`);

/** 10 — Progress : l'évolution, un jour à la fois. Chaque chiffre vient des données enregistrées ; aucun score global. */
export default function Progress() {
  const router = useRouter();
  const [period, setPeriod] = useState<Period>('7d');
  const { today, firstDay, stats, chart, lastReview } = useProgress(period);
  const [selected, setSelected] = useState(today);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const calendarY = useRef(0);
  const empty = stats.planned === 0 && stats.sessions === 0 && stats.reviews === 0;
  const rings = [
    { label: 'Priorités', hint: 'terminées sur créées', value: stats.completionRate, tone: PROGRESS_TONES.priorities },
    { label: 'Focus', hint: 'jours avec une session', value: stats.focusRate, tone: PROGRESS_TONES.focus },
    { label: 'Bilans', hint: 'jours avec un bilan', value: stats.reviewRate, tone: PROGRESS_TONES.review },
  ];
  const selectedDay = stats.days.find((day) => day.date === selected) ?? stats.days.at(-1)!;

  return (
    <TabScreen testID="progress" scrollRef={scroll}>
      <Reveal>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={type.eyebrow}>YOUR JOURNEY</Text>
            <Text style={type.displayLarge} role="heading" maxFontSizeMultiplier={1.2}>
              Ta progression.
            </Text>
          </View>
          <GlassButton
            icon={CalendarDays}
            accessibilityLabel="Aller au calendrier"
            onPress={() => scroll.current?.scrollTo({ y: calendarY.current, animated: true })}
            testID="progress-calendar"
          />
        </View>
      </Reveal>

      <Reveal index={1}>
        <Segmented
          testID="progress-period"
          accessibilityLabel="Période"
          options={PERIODS}
          value={period}
          onChange={(value) => {
            setPeriod(value);
            setSelected(today);
          }}
        />
      </Reveal>

      <Reveal index={2}>
        <GlassSurface style={styles.coreCard}>
          <View style={styles.coreRow}>
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <ProgressCore size={150} values={rings.map((ring) => ring.value)} />
            </View>
            <View style={styles.legend}>
              {rings.map((ring) => (
                <View key={ring.label} style={styles.legendRow} accessible accessibilityLabel={`${ring.label} : ${percent(ring.value)}, ${ring.hint}`}>
                  <View style={[styles.legendDot, { backgroundImage: `linear-gradient(135deg, ${ring.tone[0]}, ${ring.tone[1]})` }]} />
                  <View style={styles.legendText}>
                    <Text style={styles.legendLabel}>{ring.label}</Text>
                    <Text style={styles.legendHint}>{ring.hint}</Text>
                  </View>
                  <Text style={styles.legendValue}>{percent(ring.value)}</Text>
                </View>
              ))}
            </View>
          </View>
          {empty ? <Text style={styles.coreEmpty}>Ta progression commence avec tes premières actions : une priorité, une session, un bilan.</Text> : null}
        </GlassSurface>
      </Reveal>

      <Reveal index={3} style={styles.stats}>
        <StatCard label="PRIORITÉS TERMINÉES" value={String(stats.completed)} hint={stats.planned ? `sur ${stats.planned} créées` : 'aucune créée'} />
        <StatCard label="TEMPS DE FOCUS" value={focusLabel(stats.focusSeconds)} hint={`${stats.sessions} session${stats.sessions > 1 ? 's' : ''}`} />
      </Reveal>

      <View
        style={styles.section}
        onLayout={(e) => {
          calendarY.current = e.nativeEvent.layout.y - space.md;
        }}
      >
        <SectionTitle title="Régularité" right={<Text style={styles.sectionHint}>{stats.activeDays} jour{stats.activeDays > 1 ? 's' : ''} actif{stats.activeDays > 1 ? 's' : ''}</Text>} />
        <GlassSurface style={styles.card}>
          <ConsistencyCalendar
            key={period}
            period={period}
            days={stats.days}
            today={today}
            firstDay={firstDay}
            selected={selectedDay.date}
            onSelect={setSelected}
          />
          <CalendarLegend />
        </GlassSurface>
        <DayDetail day={selectedDay} today={today} onOpenReview={(date) => router.push(`/review/${date}`)} />
      </View>

      <View style={styles.section}>
        <SectionTitle title="Focus Activity" />
        <GlassSurface style={styles.card}>
          {stats.sessions ? (
            <FocusChart key={period} buckets={chart.buckets} unit={chart.unit} />
          ) : (
            <View style={styles.chartEmpty}>
              <Text style={type.heading}>Ton premier moment de focus commence ici.</Text>
              <DaymarkCTA compact label="Lancer une session" onPress={() => router.navigate('/focus')} testID="progress-start-focus" />
            </View>
          )}
        </GlassSurface>
      </View>

      <View style={styles.section}>
        <SectionTitle title="Bilans" right={<Text style={styles.sectionHint}>{stats.reviews} sur la période</Text>} />
        <GlassSurface style={styles.card}>
          {lastReview ? (
            <>
              <Text style={styles.reviewDate}>Dernier bilan · {formatLongDate(lastReview.review_date, today)}</Text>
              <Text style={styles.reviewPreview} numberOfLines={3}>
                {preview(lastReview.accomplishment, 160)}
              </Text>
            </>
          ) : (
            <Text style={type.caption}>Aucun bilan enregistré pour le moment.</Text>
          )}
          <TextButton label="Ouvrir le journal" tone="violet" onPress={() => router.navigate('/journal')} style={styles.left} testID="progress-open-journal" />
        </GlassSurface>
      </View>
    </TabScreen>
  );
}

function StatCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <GlassSurface style={styles.stat} accessible accessibilityLabel={`${label} : ${value}, ${hint}`}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue} maxFontSizeMultiplier={1.2}>
        {value}
      </Text>
      <Text style={styles.statHint}>{hint}</Text>
    </GlassSurface>
  );
}

/** Au toucher d'un jour : priorités, focus, bilan, et l'accès à son journal. */
function DayDetail({ day, today, onOpenReview }: { day: DayStats; today: string; onOpenReview(date: string): void }) {
  const { tasks, review } = useDayDetail(day.date);
  return (
    <Animated.View key={day.date} entering={FadeIn.duration(motion.small)}>
      <GlassSurface style={styles.detail}>
        <Text style={styles.detailDate}>{formatLongDate(day.date, today)}</Text>
        <View style={styles.detailRows}>
          <Text style={styles.detailLine}>
            {day.planned ? `${day.completed} / ${day.planned} priorités accomplies` : 'Aucune priorité ce jour-là'}
          </Text>
          {tasks.map((task) => (
            <View key={task.id} style={styles.detailTask}>
              {task.completed ? <Check size={14} color={dm.lavender} strokeWidth={2.6} /> : <Circle size={14} color={dm.textMuted} strokeWidth={2} />}
              <Text style={[styles.detailTaskText, !task.completed && { color: dm.textMuted }]} numberOfLines={1}>
                {task.title}
              </Text>
            </View>
          ))}
          <Text style={styles.detailLine}>Focus : {day.focusSeconds ? focusLabel(day.focusSeconds) : 'aucune session'}</Text>
          <Text style={styles.detailLine}>Bilan : {review?.status === 'completed' ? 'complété' : review ? 'brouillon' : 'aucun'}</Text>
        </View>
        {review || day.date === today ? (
          <TextButton
            label={review ? 'Voir le journal' : 'Écrire mon bilan'}
            tone="violet"
            onPress={() => onOpenReview(day.date)}
            style={styles.left}
            testID="progress-day-review"
          />
        ) : null}
      </GlassSurface>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  headerText: { flex: 1, gap: space.xs },
  coreCard: { padding: space.lg, gap: space.md, borderRadius: radius.xl },
  coreRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  legend: { flex: 1, gap: space.sm },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { flex: 1 },
  legendLabel: { ...type.heading, fontSize: 14, lineHeight: 18 },
  legendHint: { ...type.caption, fontSize: 11, lineHeight: 14, color: dm.textMuted },
  legendValue: { ...type.heading, fontSize: 15, fontVariant: ['tabular-nums'] },
  coreEmpty: { ...type.caption, color: dm.textSecondary },
  stats: { flexDirection: 'row', gap: space.sm },
  stat: { flex: 1, padding: space.md, gap: 4, borderRadius: radius.lg },
  statLabel: { ...type.eyebrow, fontSize: 9.5, letterSpacing: 1.6, color: dm.textMuted },
  statValue: { ...type.numeral, fontSize: 30, lineHeight: 36, letterSpacing: -1 },
  statHint: { ...type.caption, fontSize: 12, color: dm.textMuted },
  section: { gap: space.sm },
  sectionHint: { ...type.caption, color: dm.textMuted },
  card: { padding: space.lg, gap: space.md, borderRadius: radius.lg },
  detail: { padding: space.lg, gap: space.sm, borderRadius: radius.lg },
  detailDate: { ...type.heading },
  detailRows: { gap: 6 },
  detailLine: { ...type.caption, color: dm.textSecondary },
  detailTask: { flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingLeft: space.xxs },
  detailTaskText: { ...type.caption, color: dm.text, flex: 1 },
  chartEmpty: { gap: space.md },
  reviewDate: { ...type.eyebrow, fontSize: 10, letterSpacing: 1.6, color: dm.textMuted },
  reviewPreview: { ...type.body, color: dm.text },
  left: { alignSelf: 'flex-start' },
});
