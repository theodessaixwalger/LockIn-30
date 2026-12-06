import { useIsFocused, useRouter } from 'expo-router';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import Pause from 'lucide-react-native/icons/pause';
import Play from 'lucide-react-native/icons/play';
import RotateCcw from 'lucide-react-native/icons/rotate-ccw';
import Target from 'lucide-react-native/icons/target';
import Zap from 'lucide-react-native/icons/zap';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Segmented, StatusPill, TextButton } from '@/components/daymark/controls';
import { DaymarkCTA } from '@/components/daymark/cta';
import { GlassButton, GlassSurface } from '@/components/daymark/glass';
import { ClocksRunning } from '@/components/daymark/illustrations/orbit';
import { FocusCore, type CoreState } from '@/components/daymark/illustrations/cores';
import { MinutesSheet } from '@/components/daymark/minutes-sheet';
import { haptic, usePressScale } from '@/components/daymark/motion';
import { ScreenHeader } from '@/components/daymark/screen';
import { FinishSheet, TaskPickerSheet } from '@/components/focus/sheets';
import { TAB_BAR_HEIGHT } from '@/components/layout/glass-tab-bar';
import { taskMeta } from '@/components/tasks/category';
import { DEFAULT_FOCUS_MINUTES, FOCUS_PRESETS, MAX_FOCUS_MINUTES, MIN_FOCUS_MINUTES } from '@/constants';
import { canFinishEarly } from '@/database/repositories/sessions';
import { useFocusSession } from '@/hooks/use-focus-session';
import { useFocusTimer } from '@/hooks/use-focus-timer';
import { elapsedMs, formatClock } from '@/services/focusService';
import { dm, gutter, motion, radius, space, type } from '@/theme/daymark';
import type { FocusSession } from '@/types';
import { dateToTime, formatDuration } from '@/utils/dates';

const CORE_STATE = { setup: 'idle', running: 'running', paused: 'paused', done: 'done', rescue: 'idle' } as const satisfies Record<
  string,
  CoreState
>;

/**
 * 09 — Focus Mode : réglage, session en cours, pause, fin. Le FocusCore reste en place d'un état à l'autre ; seul ce
 * qui l'entoure change. Le minuteur se lit dans les horodatages enregistrés (use-focus-timer).
 */
export default function FocusScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const focused = useIsFocused();
  const focus = useFocusSession();
  const { view, session, finished, task } = focus;
  const progress = useSharedValue(0);
  const [minutes, setMinutes] = useState(DEFAULT_FOCUS_MINUTES);
  const [custom, setCustom] = useState(false);
  const [picking, setPicking] = useState(false);
  const [taskId, setTaskId] = useState<number | null>(null);
  const [finishing, setFinishing] = useState<{ elapsed: number; canRecord: boolean } | null>(null);
  const immersive = view === 'running' || view === 'paused';
  const coreSize = Math.round(Math.min(width - 2 * gutter, immersive ? 320 : 280, height * 0.36));
  // Une priorité cochée ou supprimée entre-temps n'est plus proposée.
  const picked = focus.openTasks.find((t) => t.id === taskId) ?? null;

  const previous = useRef(view);
  useEffect(() => {
    if (view === 'setup') progress.value = withTiming(0, { duration: motion.reveal });
    if (view === 'done') {
      progress.value = withTiming(1, { duration: motion.reveal });
      if (previous.current === 'running' || previous.current === 'paused') haptic.success();
    }
    if (!immersive) setFinishing(null);
    previous.current = view;
  }, [view, immersive, progress]);

  if (view === 'rescue') return <RescueInProgress onOpen={() => router.push('/rescue')} />;

  const preset = (FOCUS_PRESETS as number[]).includes(minutes);
  const durations = [
    ...FOCUS_PRESETS.map((m) => ({ value: String(m), label: `${m} min` })),
    { value: 'custom', label: preset ? 'Custom' : `${minutes} min` },
  ];

  const top = {
    setup: (
      <>
        <Text style={type.eyebrow}>TIME TO FOCUS</Text>
        <Text style={type.displayLarge} role="heading" maxFontSizeMultiplier={1.2}>
          Focus Mode
        </Text>
        <Text style={styles.headline}>Fais de la place à l’essentiel.</Text>
        <Text style={[type.body, styles.center]}>Une chose à la fois. Le reste peut attendre.</Text>
      </>
    ),
    running: (
      <>
        <StatusPill label="FOCUS ACTIVE" live />
        <SessionLabel task={task?.title ?? null} />
      </>
    ),
    paused: (
      <>
        <StatusPill label="SESSION PAUSED" />
        <Text style={styles.headline}>Prends ton temps.</Text>
        <Text style={[type.body, styles.center]}>Ta progression est sauvegardée. Reprends quand tu es prêt.</Text>
      </>
    ),
    done: (
      <>
        <Text style={type.eyebrow}>SESSION COMPLETED</Text>
        <Text style={[type.displayMedium, styles.center]} role="heading" maxFontSizeMultiplier={1.25}>
          Bien joué. Tu as tenu ton focus.
        </Text>
      </>
    ),
  }[view];

  const bottom = {
    setup: (
      <>
        <Text style={styles.planned} accessibilityLabel={`${minutes} minutes`}>
          {formatClock(minutes * 60_000)}
        </Text>
        <Segmented
          testID="focus-duration"
          accessibilityLabel="Durée de la session"
          options={durations}
          value={preset ? String(minutes) : 'custom'}
          onChange={(value) => (value === 'custom' ? setCustom(true) : setMinutes(Number(value)))}
        />
        <TaskRow title={picked?.title ?? null} meta={picked ? taskMeta(picked) : ''} onPress={() => setPicking(true)} />
        <Errors message={focus.error} />
        <DaymarkCTA testID="focus-start" label="Démarrer ma session" icon={Play} onPress={() => focus.start(minutes, picked?.id ?? null)} />
      </>
    ),
    running: session ? (
      <>
        <SessionClock session={session} progress={progress} />
        <Text style={styles.initial}>Session de {formatDuration(session.duration_seconds / 60)}</Text>
        <Errors message={focus.error} />
        <View style={styles.controls}>
          <GlassButton testID="focus-pause" icon={Pause} label="Mettre en pause" onPress={focus.pause} />
          <TextButton testID="focus-stop" label="Terminer la session" onPress={() => setFinishing(finishInfo(session))} />
        </View>
      </>
    ) : null,
    paused: session ? (
      <>
        <SessionClock session={session} progress={progress} />
        <Text style={styles.initial}>{task ? task.title : 'Session libre'} · {formatDuration(session.duration_seconds / 60)}</Text>
        <Errors message={focus.error} />
        <View style={styles.controls}>
          <DaymarkCTA testID="focus-resume" label="Reprendre ma session" icon={Play} onPress={focus.resume} />
          <TextButton testID="focus-stop" label="Terminer la session" onPress={() => setFinishing(finishInfo(session))} />
        </View>
      </>
    ) : null,
    done: finished ? (
      <>
        <Summary session={finished} task={task?.title ?? null} />
        {task && !task.completed ? (
          <TextButton
            testID="focus-complete-task"
            label={`Marquer « ${task.title} » comme faite`}
            icon={CircleCheck}
            tone="violet"
            onPress={() => focus.completeTask() && haptic.success()}
          />
        ) : null}
        <Errors message={focus.error} />
        <View style={styles.controls}>
          <DaymarkCTA
            testID="focus-home"
            label="Retour à ma journée"
            onPress={() => {
              focus.reset();
              router.navigate('/');
            }}
          />
          <GlassButton testID="focus-new" icon={RotateCcw} label="Nouvelle session" onPress={focus.reset} />
        </View>
      </>
    ) : null,
  }[view];

  return (
    <ClocksRunning.Provider value={focused}>
      <View style={styles.root} testID="focus">
        <View style={{ paddingTop: insets.top }}>
          <ScreenHeader
            section={immersive ? 'DEEP WORK' : 'FOCUS'}
            onBack={immersive ? () => router.navigate('/') : undefined}
            backIcon={ChevronDown}
            backLabel="Revenir à ma journée, la session continue"
          />
        </View>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: immersive ? insets.bottom + space.lg : insets.bottom + TAB_BAR_HEIGHT + space.xxl },
          ]}
        >
          <Animated.View key={`top-${view}`} entering={FadeIn.duration(motion.reveal)} style={styles.top}>
            {top}
          </Animated.View>
          <View style={styles.core} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <FocusCore size={coreSize} state={CORE_STATE[view]} progress={progress} />
          </View>
          <Animated.View key={`bottom-${view}`} entering={FadeIn.duration(motion.reveal).delay(80)} style={styles.bottom}>
            {bottom}
          </Animated.View>
        </ScrollView>

        <MinutesSheet
          visible={custom}
          title="Combien de temps veux-tu te concentrer ?"
          initial={preset ? null : minutes}
          min={MIN_FOCUS_MINUTES}
          max={MAX_FOCUS_MINUTES}
          onClose={() => setCustom(false)}
          onConfirm={(value) => {
            setMinutes(value);
            setCustom(false);
          }}
        />
        <TaskPickerSheet
          visible={picking}
          tasks={focus.openTasks}
          selected={picked?.id ?? null}
          onClose={() => setPicking(false)}
          onSelect={(id) => {
            setTaskId(id);
            setPicking(false);
          }}
        />
        <FinishSheet
          visible={!!finishing}
          elapsedMs={finishing?.elapsed ?? 0}
          canRecord={finishing?.canRecord ?? false}
          onClose={() => setFinishing(null)}
          onRecord={focus.finishEarly}
          onCancelSession={() => {
            if (focus.cancel()) focus.reset();
          }}
        />
      </View>
    </ClocksRunning.Provider>
  );
}

const finishInfo = (session: FocusSession) => {
  const now = Date.now();
  return { elapsed: elapsedMs(session, now), canRecord: canFinishEarly(session, now) };
};

function SessionClock({ session, progress }: { session: FocusSession; progress: SharedValue<number> }) {
  const remaining = useFocusTimer(session, progress);
  const clock = formatClock(remaining);
  return (
    <View style={styles.clockBox}>
      <Text style={styles.clock} role="timer" accessibilityLabel={`Temps restant : ${clock}`} maxFontSizeMultiplier={1.1}>
        {clock}
      </Text>
      <Text style={styles.clockLabel}>TIME REMAINING</Text>
    </View>
  );
}

function SessionLabel({ task }: { task: string | null }) {
  return task ? (
    <View style={styles.label}>
      <Text style={styles.labelEyebrow}>PRIORITÉ</Text>
      <Text style={styles.headline} numberOfLines={2}>
        {task}
      </Text>
    </View>
  ) : (
    <View style={styles.label}>
      <Text style={styles.labelEyebrow}>FREE FOCUS SESSION</Text>
      <Text style={[type.body, styles.center]}>Concentre-toi sur ce qui compte pour toi.</Text>
    </View>
  );
}

function TaskRow({ title, meta, onPress }: { title: string | null; meta: string; onPress(): void }) {
  const press = usePressScale(0.98);
  return (
    <Animated.View style={press.style}>
      <Pressable
        testID="focus-pick-task"
        role="button"
        accessibilityLabel={`Priorité associée : ${title ?? 'session libre'}. Changer`}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        onPress={() => {
          haptic.tap();
          onPress();
        }}
      >
        <GlassSurface style={styles.taskRow}>
          <Target size={18} color={title ? dm.violet : dm.textMuted} strokeWidth={1.9} />
          <View style={styles.taskText}>
            <Text style={styles.labelEyebrow}>PRIORITÉ ASSOCIÉE</Text>
            <Text style={type.heading} numberOfLines={1}>
              {title ?? 'Session libre'}
            </Text>
            {meta ? <Text style={type.caption}>{meta}</Text> : null}
          </View>
          <ChevronRight size={18} color={dm.textMuted} strokeWidth={2} />
        </GlassSurface>
      </Pressable>
    </Animated.View>
  );
}

function Summary({ session, task }: { session: FocusSession; task: string | null }) {
  const seconds = session.actual_duration_seconds ?? session.duration_seconds;
  const rows = [
    ['PRIORITÉ', task ?? 'Session libre'],
    ['DÉBUT', dateToTime(new Date(session.started_at))],
    ['FIN', session.ended_at ? dateToTime(new Date(session.ended_at)) : '—'],
  ];
  return (
    <GlassSurface style={styles.summary}>
      <View style={styles.summaryTime} accessible accessibilityLabel={`Temps de focus : ${formatDuration(Math.floor(seconds / 60))}`}>
        <Text style={styles.labelEyebrow}>FOCUS TIME</Text>
        <Text style={styles.focusTime}>{formatDuration(Math.floor(seconds / 60))}</Text>
      </View>
      {rows.map(([label, value]) => (
        <View key={label} style={styles.summaryRow} accessible accessibilityLabel={`${label} : ${value}`}>
          <Text style={styles.labelEyebrow}>{label}</Text>
          <Text style={styles.summaryValue} numberOfLines={1}>
            {value}
          </Text>
        </View>
      ))}
    </GlassSurface>
  );
}

function Errors({ message }: { message: string | null }) {
  return message ? (
    <Text style={styles.error} role="alert">
      {message}
    </Text>
  ) : null;
}

/** Une session Rescue tourne : elle se suit depuis son écran. */
function RescueInProgress({ onOpen }: { onOpen(): void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, styles.rescue, { paddingTop: insets.top + space.xxl }]}>
      <GlassSurface style={styles.rescueCard}>
        <Zap size={22} color={dm.lavender} strokeWidth={2} />
        <Text style={type.heading}>Un Rescue est en cours.</Text>
        <Text style={type.caption}>Tes cinq minutes t’attendent sur l’écran Rescue.</Text>
        <DaymarkCTA compact label="Voir mon Rescue" onPress={onOpen} testID="focus-open-rescue" />
      </GlassSurface>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: gutter, gap: space.lg },
  top: { alignItems: 'center', gap: space.xs },
  center: { textAlign: 'center' },
  headline: { ...type.heading, fontSize: 20, lineHeight: 26, letterSpacing: -0.4, textAlign: 'center' },
  core: { alignItems: 'center' },
  bottom: { gap: space.md },
  planned: { ...type.numeral, fontSize: 56, lineHeight: 62, letterSpacing: -2, textAlign: 'center', marginTop: -space.md },
  clockBox: { alignItems: 'center', gap: 2, marginTop: -space.md },
  clock: { ...type.numeral, fontSize: 76, lineHeight: 84, letterSpacing: -3 },
  clockLabel: { ...type.eyebrow, color: dm.textMuted },
  initial: { ...type.caption, color: dm.textMuted, textAlign: 'center' },
  controls: { gap: space.xs, marginTop: space.xs },
  label: { alignItems: 'center', gap: space.xxs, marginTop: space.xs },
  labelEyebrow: { ...type.eyebrow, fontSize: 10, letterSpacing: 1.8, color: dm.textMuted },
  taskRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.lg },
  taskText: { flex: 1, gap: 2 },
  summary: { padding: space.lg, gap: space.sm, borderRadius: radius.lg },
  summaryTime: { gap: 2, paddingBottom: space.xs },
  focusTime: { ...type.numeral, fontSize: 44, lineHeight: 50, letterSpacing: -1.6, color: dm.lavender },
  summaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  summaryValue: { ...type.heading, fontSize: 15, flexShrink: 1, textAlign: 'right' },
  error: { ...type.caption, color: dm.danger, textAlign: 'center' },
  rescue: { paddingHorizontal: gutter },
  rescueCard: { padding: space.lg, gap: space.sm, borderRadius: radius.xl },
});
