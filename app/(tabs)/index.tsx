import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Settings from 'lucide-react-native/icons/settings';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import {
  AddPriority,
  FocusCard,
  MomentumCard,
  PersonalFocus,
  PrioritiesEmpty,
  RescueCard,
  ReviewCard,
} from '@/components/dashboard/cards';
import { GlassButton } from '@/components/daymark/glass';
import { haptic, Reveal } from '@/components/daymark/motion';
import { SectionTitle, TabScreen } from '@/components/daymark/screen';
import { PriorityCard } from '@/components/tasks/priority-card';
import { MAX_DAILY_TASKS } from '@/constants';
import { getOpenRescue } from '@/database/repositories/rescue';
import { setTaskCompleted } from '@/database/repositories/tasks';
import { TrialReminder } from '@/features/premium/trial-reminder';
import { useActiveFocus } from '@/hooks/use-active-focus';
import { useDailyDashboard } from '@/hooks/use-daily-dashboard';
import { useQuery } from '@/hooks/use-query';
import { momentPhrase, personalFocus } from '@/services/dashboardService';
import { dm, motion, space, type } from '@/theme/daymark';
import type { Task } from '@/types';
import { formatLongDate } from '@/utils/dates';

/** 07 — Today : comprendre sa journée en cinq secondes, puis passer à l'action. */
export default function Today() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { today, tasks, day, review, answers } = useDailyDashboard();
  const { session, rescue } = useActiveFocus();
  const openRescue = useQuery(getOpenRescue, []);
  const [error, setError] = useState<string | null>(null);
  const focus = personalFocus(answers);

  const toggle = (task: Task) => {
    try {
      setTaskCompleted(db, task.id, !task.completed);
      setError(null);
    } catch {
      haptic.warn();
      setError('Impossible d’enregistrer ce changement. Réessaie.');
    }
  };

  return (
    <TabScreen testID="today">
      <Reveal>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={type.eyebrow}>{formatLongDate(today)}</Text>
            <Text style={type.displayLarge} role="heading" maxFontSizeMultiplier={1.2}>
              Aujourd’hui.
            </Text>
            <Text style={type.body}>{momentPhrase(new Date())}</Text>
          </View>
          <GlassButton icon={Settings} accessibilityLabel="Réglages" onPress={() => router.push('/settings')} testID="open-settings" />
        </View>
      </Reveal>

      <TrialReminder />

      <Reveal index={1}>
        <MomentumCard day={day} />
      </Reveal>

      <Reveal index={2} style={styles.section}>
        <SectionTitle
          title="Tes priorités"
          right={
            <Text style={styles.counter} accessibilityLabel={`${tasks.length} priorités sur ${MAX_DAILY_TASKS}`}>
              {tasks.length} / {MAX_DAILY_TASKS}
            </Text>
          }
        />
        {tasks.length ? (
          tasks.map((task, i) => (
            <Animated.View key={task.id} layout={LinearTransition.duration(motion.small)} entering={FadeIn.duration(motion.reveal)}>
              <PriorityCard task={task} index={i} onToggle={() => toggle(task)} onEdit={() => router.push(`/task/${task.id}`)} />
            </Animated.View>
          ))
        ) : (
          <PrioritiesEmpty onDefine={() => router.push('/task/new')} />
        )}
        {tasks.length > 0 && tasks.length < MAX_DAILY_TASKS ? <AddPriority onPress={() => router.push('/task/new')} /> : null}
        {error ? (
          <Animated.Text entering={FadeIn} exiting={FadeOut} style={styles.error} role="alert">
            {error}
          </Animated.Text>
        ) : null}
      </Reveal>

      <Reveal index={3}>
        <FocusCard
          focusSeconds={day.focusSeconds}
          running={!!session}
          onOpen={() => (rescue ? router.push('/rescue') : router.navigate('/focus'))}
        />
      </Reveal>

      <Reveal index={4}>
        <RescueCard resuming={!!openRescue} onOpen={() => router.push('/rescue')} />
      </Reveal>

      <Reveal index={5}>
        <ReviewCard
          status={review?.status === 'completed' ? 'done' : review ? 'draft' : 'todo'}
          onOpen={() => router.push(`/review/${today}`)}
        />
      </Reveal>

      <Reveal index={6}>
        <PersonalFocus {...focus} />
      </Reveal>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  headerText: { flex: 1, gap: space.xs },
  section: { gap: space.sm },
  counter: { ...type.caption, fontFamily: type.heading.fontFamily, color: dm.textMuted, fontVariant: ['tabular-nums'] },
  error: { ...type.caption, color: dm.danger },
});
