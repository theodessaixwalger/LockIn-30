import { useRouter } from 'expo-router';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import Feather from 'lucide-react-native/icons/feather';
import Pause from 'lucide-react-native/icons/pause';
import Play from 'lucide-react-native/icons/play';
import Sparkles from 'lucide-react-native/icons/sparkles';
import Target from 'lucide-react-native/icons/target';
import Timer from 'lucide-react-native/icons/timer';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { Segmented, StatusPill, TextButton } from '@/components/daymark/controls';
import { DaymarkCTA } from '@/components/daymark/cta';
import { DaymarkField } from '@/components/daymark/field';
import { GlassButton, GlassSelectionCard, GlassSurface } from '@/components/daymark/glass';
import { RescueCore, type RescueCoreState } from '@/components/daymark/illustrations/cores';
import { haptic, Reveal, usePressScale } from '@/components/daymark/motion';
import { DaymarkScreen, ScreenHeader } from '@/components/daymark/screen';
import { CATEGORY_ICONS, taskMeta } from '@/components/tasks/category';
import { DEFAULT_FOCUS_MINUTES, FOCUS_PRESETS, RESCUE_ACTION_MAX, RESCUE_MINUTES } from '@/constants';
import { useFocusTimer } from '@/hooks/use-focus-timer';
import { useRescueSession, type RescueView } from '@/hooks/use-rescue-session';
import { formatClock } from '@/services/focusService';
import { TITLE_MAX } from '@/services/taskService';
import { dm, gutter, motion, radius, space, type } from '@/theme/daymark';
import type { FocusSession } from '@/types';
import { formatDuration } from '@/utils/dates';

const CORE_STATE: Partial<Record<RescueView, RescueCoreState>> = { launching: 'launching', running: 'running', paused: 'paused', success: 'done' };
const NEXT_MINUTES = FOCUS_PRESETS.map((m) => ({ value: String(m), label: `${m} min` }));

/**
 * 12 — Rescue Mode : de la tâche qui bloque à une première action de cinq minutes. Identify et Simplify sont un
 * formulaire ; Start et Success gardent le RescueCore en place pendant que le texte autour change.
 */
export default function Rescue() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const rescue = useRescueSession();
  const { view } = rescue;
  const progress = useSharedValue(0);
  const [next, setNext] = useState(String(DEFAULT_FOCUS_MINUTES));
  const coreSize = Math.round(Math.min(width - 2 * gutter, 280, height * 0.33));
  const core = CORE_STATE[view];

  const previous = useRef(view);
  useEffect(() => {
    if (view === 'success') {
      progress.value = withTiming(1, { duration: motion.reveal });
      if (previous.current === 'running' || previous.current === 'paused') haptic.success();
    }
    if (view === 'identify' || view === 'simplify') progress.value = 0;
    previous.current = view;
  }, [view, progress]);

  const header = (
    <ScreenHeader
      section={core ? 'RESCUE' : 'RESCUE MODE'}
      onBack={rescue.back}
      backIcon={view === 'running' || view === 'paused' ? ChevronDown : undefined}
      backLabel={view === 'running' || view === 'paused' ? 'Quitter, tes cinq minutes se mettent en pause' : 'Retour'}
    />
  );

  if (view === 'busy')
    return (
      <DaymarkScreen variant="rescue" header={header}>
        <GlassSurface style={styles.card}>
          <Timer size={22} color={dm.lavender} strokeWidth={2} />
          <Text style={type.heading}>Une session de focus est déjà en cours.</Text>
          <Text style={type.caption}>Termine-la ou annule-la avant de lancer un Rescue : une seule session à la fois.</Text>
          <DaymarkCTA compact label="Voir ma session" onPress={() => router.dismissTo('/focus')} testID="rescue-open-focus" />
        </GlassSurface>
      </DaymarkScreen>
    );

  if (view === 'identify') {
    const label = 'Débloquer ma tâche';
    return (
      <DaymarkScreen
        testID="rescue-identify"
        variant="rescue"
        header={header}
        error={rescue.error}
        keyboardAction={{ label, onPress: rescue.identify, disabled: !!rescue.errors.title }}
        footer={<DaymarkCTA testID="rescue-identify-next" label={label} disabled={!!rescue.errors.title} onPress={rescue.identify} />}
      >
        <Intro step="STEP 01 / IDENTIFY" title="Tu repousses quelque chose ?">
          Pas besoin de tout accomplir maintenant. Identifions simplement ce qui te bloque.
        </Intro>
        <Reveal index={3} style={styles.group}>
          <Text style={styles.label}>CE QUI TE BLOQUE</Text>
          {rescue.openTasks.length === 0 ? (
            <Text style={type.caption}>Aucune priorité en attente aujourd’hui : écris simplement la tâche qui te bloque.</Text>
          ) : null}
          <View style={styles.choices} role="radiogroup" accessibilityLabel="Tâche qui te bloque">
            {rescue.openTasks.map((task) => (
              <GlassSelectionCard
                key={task.id}
                testID={`rescue-task-${task.id}`}
                title={task.title}
                description={taskMeta(task) || undefined}
                icon={task.category ? CATEGORY_ICONS[task.category] : Target}
                selected={rescue.taskId === task.id}
                onPress={() => rescue.set.taskId(task.id)}
              />
            ))}
            <GlassSelectionCard
              testID="rescue-free"
              title="Autre chose"
              description="Une tâche libre, qui ne sera pas ajoutée à tes priorités."
              icon={Feather}
              selected={rescue.taskId == null}
              onPress={() => rescue.set.taskId(null)}
            />
          </View>
          {rescue.taskId == null ? (
            <Animated.View entering={FadeIn.duration(motion.reveal)}>
              <DaymarkField
                testID="rescue-free-title"
                label="TA TÂCHE"
                value={rescue.freeTitle}
                onChangeText={rescue.set.freeTitle}
                placeholder="Exemple : préparer mon oral d’anglais"
                maxLength={TITLE_MAX}
                autoFocus={rescue.openTasks.length > 0}
                returnKeyType="done"
                submitBehavior="blurAndSubmit"
              />
            </Animated.View>
          ) : null}
        </Reveal>
      </DaymarkScreen>
    );
  }

  if (view === 'simplify') {
    const label = 'Je suis prêt à commencer';
    const ready = !rescue.errors.firstAction;
    return (
      <DaymarkScreen
        testID="rescue-simplify"
        variant="rescue"
        header={header}
        error={rescue.error}
        keyboardAction={{ label, onPress: rescue.launch, disabled: !ready }}
        footer={<DaymarkCTA testID="rescue-start" label={label} icon={Play} disabled={!ready} onPress={rescue.launch} />}
      >
        <Intro step="STEP 02 / SIMPLIFY" title="Quel est le plus petit pas possible ?">
          Oublie le résultat final. Concentre-toi uniquement sur la première action.
        </Intro>
        <Reveal index={3}>
          <GlassSurface style={styles.taskCard}>
            <View style={styles.taskText}>
              <Text style={styles.label}>TA TÂCHE</Text>
              <Text style={type.heading} numberOfLines={2}>
                {rescue.title}
              </Text>
            </View>
            <TextButton label="Changer" tone="violet" onPress={rescue.back} testID="rescue-change-task" />
          </GlassSurface>
        </Reveal>
        <Reveal index={4}>
          <DaymarkField
            testID="rescue-action"
            label="MA PREMIÈRE ACTION"
            value={rescue.firstAction}
            onChangeText={rescue.set.firstAction}
            placeholder="Exemple : ouvrir mon document et écrire les trois premières lignes..."
            maxLength={RESCUE_ACTION_MAX}
            multiline
            minHeight={110}
            description={`Si petite qu’elle tient en ${RESCUE_MINUTES} minutes.`}
          />
        </Reveal>
        {rescue.firstAction.trim() !== rescue.suggestion ? (
          <Reveal index={5}>
            <Suggestion text={rescue.suggestion} onUse={() => rescue.set.firstAction(rescue.suggestion)} />
          </Reveal>
        ) : null}
        <TextButton label="Abandonner ce Rescue" onPress={rescue.discard} style={styles.left} testID="rescue-discard" />
      </DaymarkScreen>
    );
  }

  // Start (lancement, en cours, en pause) et Success : le RescueCore reste en place.
  const shown = rescue.live ?? rescue.completed;
  const action = shown?.first_action ?? rescue.firstAction;
  const taskTitle = shown?.original_task_title ?? rescue.title;
  const top = {
    launching: <StartTitle />,
    running: <StartTitle />,
    paused: (
      <>
        <StatusPill label="RESCUE PAUSED" />
        <Text style={[type.displayMedium, styles.center]} role="heading">
          Tes cinq minutes t’attendent.
        </Text>
        <Text style={[type.body, styles.center]}>Rien n’est perdu. Reprends quand tu es prêt.</Text>
      </>
    ),
    success: (
      <>
        <Text style={type.eyebrow}>FIRST STEP COMPLETED</Text>
        <Text style={[type.displayMedium, styles.center]} role="heading" maxFontSizeMultiplier={1.25}>
          Tu as commencé. C’est ce qui compte.
        </Text>
        <Text style={[type.body, styles.center]}>Tu as dépassé le moment le plus difficile : celui où il fallait se lancer.</Text>
      </>
    ),
  }[view];

  const footer =
    view === 'running' ? (
      <Animated.View entering={FadeIn.duration(motion.reveal)} style={styles.controls}>
        <GlassButton testID="rescue-pause" icon={Pause} label="Mettre en pause" onPress={rescue.pause} />
        <TextButton testID="rescue-cancel" label="Annuler" onPress={rescue.cancel} style={styles.centerSelf} />
      </Animated.View>
    ) : view === 'paused' ? (
      <View style={styles.controls}>
        <DaymarkCTA testID="rescue-resume" label="Reprendre" icon={Play} onPress={rescue.resume} />
        <TextButton testID="rescue-cancel" label="Annuler" onPress={rescue.cancel} style={styles.centerSelf} />
      </View>
    ) : view === 'success' ? (
      <View style={styles.controls}>
        <DaymarkCTA testID="rescue-continue" label="Continuer à avancer" onPress={() => rescue.continueWith(Number(next))} />
        <GlassButton testID="rescue-home" label="Retour à ma journée" onPress={rescue.home} />
      </View>
    ) : undefined;

  return (
    <DaymarkScreen testID={`rescue-${view}`} variant="rescue" header={header} error={rescue.error} footer={footer} contentStyle={styles.immersive}>
      <Animated.View key={`top-${view === 'launching' ? 'running' : view}`} entering={FadeIn.duration(motion.reveal)} style={styles.top}>
        {top}
      </Animated.View>
      <View style={styles.core} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <RescueCore size={coreSize} state={core ?? 'idle'} progress={progress} />
      </View>
      <Animated.View key={`bottom-${view === 'success' ? 'success' : 'start'}`} entering={FadeIn.duration(motion.reveal)} style={styles.bottom}>
        {view === 'success' && rescue.completed ? (
          <>
            <Recap
              rows={[
                ['TEMPS ACCOMPLI', formatDuration(Math.floor((rescue.completed.actual_duration_seconds ?? 0) / 60))],
                ['ACTION', action],
                ['TÂCHE', taskTitle],
              ]}
            />
            <View style={styles.group}>
              <Text style={styles.label}>CONTINUER EN FOCUS MODE</Text>
              <Segmented testID="rescue-next-minutes" accessibilityLabel="Durée de la session suivante" options={NEXT_MINUTES} value={next} onChange={setNext} />
            </View>
          </>
        ) : (
          <>
            <RescueClock session={view === 'launching' ? null : rescue.session} progress={progress} />
            <Recap
              rows={[
                ['MA PREMIÈRE ACTION', action],
                ['TÂCHE', taskTitle],
              ]}
            />
          </>
        )}
      </Animated.View>
    </DaymarkScreen>
  );
}

function Intro({ step, title, children }: { step: string; title: string; children: string }) {
  return (
    <View style={styles.intro}>
      <Reveal>
        <Text style={type.eyebrow}>{step}</Text>
      </Reveal>
      <Reveal index={1}>
        <Text style={type.displayMedium} role="heading" maxFontSizeMultiplier={1.25}>
          {title}
        </Text>
      </Reveal>
      <Reveal index={2}>
        <Text style={type.body}>{children}</Text>
      </Reveal>
    </View>
  );
}

function StartTitle() {
  return (
    <>
      <Text style={type.eyebrow}>LET’S GO</Text>
      <StatusPill label="JUST FIVE MINUTES" live />
      <Text style={[type.displayMedium, styles.center]} role="heading" maxFontSizeMultiplier={1.25}>
        Commence maintenant.
      </Text>
    </>
  );
}

/** Le minuteur partagé avec Focus Mode ; avant le démarrage, les cinq minutes prévues. */
function RescueClock({ session, progress }: { session: FocusSession | null; progress: SharedValue<number> }) {
  const remaining = useFocusTimer(session, session ? progress : undefined);
  const clock = formatClock(session ? remaining : RESCUE_MINUTES * 60_000);
  return (
    <View style={styles.clockBox}>
      <Text style={styles.clock} role="timer" accessibilityLabel={`Temps restant : ${clock}`} maxFontSizeMultiplier={1.1}>
        {clock}
      </Text>
      <Text style={styles.label}>TIME REMAINING</Text>
    </View>
  );
}

function Recap({ rows }: { rows: [string, string][] }) {
  return (
    <GlassSurface style={styles.recap}>
      {rows.map(([label, value]) => (
        <View key={label} style={styles.recapRow} accessible accessibilityLabel={`${label} : ${value}`}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.recapValue}>{value}</Text>
        </View>
      ))}
    </GlassSurface>
  );
}

/** Suggestion prédéfinie selon la catégorie : la toucher remplit la première action. */
function Suggestion({ text, onUse }: { text: string; onUse(): void }) {
  const press = usePressScale(0.98);
  return (
    <Animated.View style={press.style}>
      <Pressable
        testID="rescue-suggestion"
        role="button"
        accessibilityLabel={`Suggestion : ${text}`}
        accessibilityHint="Remplit ta première action"
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        onPress={() => {
          haptic.select();
          onUse();
        }}
      >
        <GlassSurface style={styles.suggestion}>
          <Sparkles size={18} color={dm.lavender} strokeWidth={1.9} />
          <View style={styles.taskText}>
            <Text style={styles.label}>SUGGESTION</Text>
            <Text style={styles.suggestionText}>{text}</Text>
          </View>
          <Text style={styles.use}>Utiliser</Text>
        </GlassSurface>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  intro: { gap: space.sm },
  group: { gap: space.sm },
  label: { ...type.eyebrow, fontSize: 10, letterSpacing: 1.8, color: dm.textMuted },
  choices: { gap: space.xs },
  card: { padding: space.lg, gap: space.sm, borderRadius: radius.xl },
  taskCard: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.lg },
  taskText: { flex: 1, gap: 2 },
  suggestion: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.lg },
  suggestionText: { ...type.caption, color: dm.text, fontSize: 14 },
  use: { ...type.caption, fontFamily: type.heading.fontFamily, color: dm.lavender },
  left: { alignSelf: 'flex-start' },
  immersive: { paddingTop: space.sm, gap: space.lg },
  top: { alignItems: 'center', gap: space.xs },
  center: { textAlign: 'center' },
  centerSelf: { alignSelf: 'center' },
  core: { alignItems: 'center' },
  bottom: { gap: space.md },
  clockBox: { alignItems: 'center', gap: 2, marginTop: -space.md },
  clock: { ...type.numeral, fontSize: 64, lineHeight: 72, letterSpacing: -2.4 },
  recap: { padding: space.lg, gap: space.sm, borderRadius: radius.lg },
  recapRow: { gap: 2 },
  recapValue: { ...type.heading, fontSize: 15 },
  controls: { gap: space.xs },
});
