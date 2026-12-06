import type { LucideIcon } from 'lucide-react-native';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import NotebookPen from 'lucide-react-native/icons/notebook-pen';
import Play from 'lucide-react-native/icons/play';
import Plus from 'lucide-react-native/icons/plus';
import Timer from 'lucide-react-native/icons/timer';
import Zap from 'lucide-react-native/icons/zap';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { CheckReveal } from '@/components/daymark/check';
import { StatusBadge, TextButton } from '@/components/daymark/controls';
import { DaymarkCTA } from '@/components/daymark/cta';
import { GlassSurface } from '@/components/daymark/glass';
import { ProgressCore } from '@/components/daymark/illustrations/cores';
import { haptic, usePressScale } from '@/components/daymark/motion';
import type { DayStats } from '@/services/progressService';
import { dm, motion, radius, space, type } from '@/theme/daymark';
import { formatDuration } from '@/utils/dates';

/** « 25 min » de focus réellement accompli, jamais arrondi à la hausse. */
export const focusLabel = (seconds: number) => formatDuration(Math.floor(seconds / 60));

/** Daily Momentum : priorités accomplies, ProgressCore, focus du jour et état du bilan. */
export function MomentumCard({ day }: { day: DayStats }) {
  const { planned, completed, focusSeconds, reviewed } = day;
  const summary = planned
    ? `${completed} ${completed > 1 ? 'priorités accomplies' : 'priorité accomplie'} sur ${planned}`
    : 'Ta journée commence ici';
  return (
    <GlassSurface
      style={styles.momentum}
      accessible
      accessibilityLabel={`Daily momentum. ${summary}. Focus : ${focusLabel(focusSeconds)}. Bilan : ${reviewed ? 'complété' : 'à faire'}.`}
    >
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.momentumLight]} />
      <View style={styles.momentumTop}>
        <View style={styles.momentumText}>
          <Text style={type.eyebrow}>DAILY MOMENTUM</Text>
          {planned ? (
            <>
              <Text style={styles.count} maxFontSizeMultiplier={1.2}>
                {completed}
                <Text style={styles.countTotal}> / {planned}</Text>
              </Text>
              <Text style={type.caption}>Priorités accomplies</Text>
            </>
          ) : (
            <>
              <Text style={styles.start} maxFontSizeMultiplier={1.3}>
                Ta journée commence ici
              </Text>
              <Text style={type.caption}>Ton momentum se construit avec tes priorités.</Text>
            </>
          )}
        </View>
        <ProgressCore size={124} values={[planned ? completed / planned : null]} delay={150} />
      </View>
      <View style={styles.stats}>
        <Stat icon={Timer} label="FOCUS" value={focusLabel(focusSeconds)} />
        <View style={styles.statDivider} />
        <Stat icon={NotebookPen} label="BILAN" value={reviewed ? 'Complété' : 'À faire'} lit={reviewed} />
      </View>
    </GlassSurface>
  );
}

function Stat({ icon: Icon, label, value, lit = false }: { icon: LucideIcon; label: string; value: string; lit?: boolean }) {
  return (
    <View style={styles.stat}>
      <Icon size={16} color={lit ? dm.lavender : dm.textMuted} strokeWidth={1.9} />
      <View style={styles.statText}>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={[styles.statValue, lit && { color: dm.lavender }]} maxFontSizeMultiplier={1.3}>
          {value}
        </Text>
      </View>
    </View>
  );
}

/** État vide des priorités : la journée reste à définir. */
export function PrioritiesEmpty({ onDefine }: { onDefine(): void }) {
  return (
    <GlassSurface style={styles.empty} testID="today-empty">
      <Text style={type.heading}>Rien de prévu pour le moment.</Text>
      <Text style={type.caption}>Choisis les trois actions qui feront avancer ta journée.</Text>
      <View style={styles.emptyCta}>
        <DaymarkCTA compact label="Définir mes priorités" onPress={onDefine} testID="define-priorities" />
      </View>
    </GlassSurface>
  );
}

export function AddPriority({ onPress }: { onPress(): void }) {
  const press = usePressScale(0.98);
  return (
    <Animated.View style={press.style}>
      <Pressable
        testID="add-task"
        role="button"
        accessibilityLabel="Ajouter une priorité"
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        onPress={() => {
          haptic.tap();
          onPress();
        }}
        style={styles.add}
      >
        <Plus size={18} color={dm.lavender} strokeWidth={2} />
        <Text style={styles.addText}>Ajouter une priorité</Text>
      </Pressable>
    </Animated.View>
  );
}

/** Focus Session : temps du jour, puis l'accès au Focus Mode (pas de minuteur ici). */
export function FocusCard({ focusSeconds, running, onOpen }: { focusSeconds: number; running: boolean; onOpen(): void }) {
  return (
    <GlassSurface style={styles.focus}>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.focusLight]} />
      <View style={styles.focusHead}>
        <Text style={type.eyebrow}>FOCUS SESSION</Text>
        <Text style={styles.focusTime} accessibilityLabel={`Aujourd’hui : ${focusLabel(focusSeconds)} de focus`}>
          {focusLabel(focusSeconds)}
          <Text style={styles.focusTimeLabel}> aujourd’hui</Text>
        </Text>
      </View>
      <Text style={styles.focusTitle} maxFontSizeMultiplier={1.3}>
        {running ? 'Ta session est en cours.' : 'Passe en mode concentration.'}
      </Text>
      <Text style={type.caption}>Accorde toute ton attention à ce qui compte.</Text>
      <View style={styles.focusCta}>
        <DaymarkCTA
          compact
          testID="open-focus"
          label={running ? 'Voir ma session' : 'Commencer une session'}
          icon={running ? ArrowRight : Play}
          onPress={onOpen}
        />
      </View>
    </GlassSurface>
  );
}

/** Rescue Mode : carte compacte, toujours à portée, sans concurrencer les priorités. */
export function RescueCard({ resuming, onOpen }: { resuming: boolean; onOpen(): void }) {
  const press = usePressScale(0.98);
  return (
    <Animated.View style={press.style}>
      <Pressable
        testID="open-rescue"
        role="button"
        accessibilityLabel={resuming ? 'Reprendre mon Rescue' : 'Difficile de commencer ? Ouvrir Rescue Mode'}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        onPress={() => {
          haptic.tap();
          onOpen();
        }}
      >
        <GlassSurface style={styles.rescue}>
          <View style={styles.zap}>
            <Zap size={18} color={dm.lavender} strokeWidth={2} fill="rgba(185,171,255,0.25)" />
          </View>
          <View style={styles.rescueText}>
            <Text style={type.heading}>{resuming ? 'Ton Rescue t’attend.' : 'Difficile de commencer ?'}</Text>
            <Text style={type.caption}>
              {resuming ? 'Reprends là où tu t’étais arrêté.' : 'Transforme ta tâche en une première action de cinq minutes.'}
            </Text>
          </View>
          <ChevronRight size={18} color={dm.textMuted} strokeWidth={2} />
        </GlassSurface>
      </Pressable>
    </Animated.View>
  );
}

/** Bilan quotidien : à faire, brouillon ou complété ; ouvre l'éditeur du jour. */
export function ReviewCard({ status, onOpen }: { status: 'todo' | 'draft' | 'done'; onOpen(): void }) {
  const done = status === 'done';
  return (
    <GlassSurface style={styles.review}>
      <View style={styles.reviewHead}>
        <View style={styles.reviewText}>
          <Text style={type.heading}>Ton bilan quotidien</Text>
          <Text style={type.caption}>Prends quelques minutes pour réfléchir.</Text>
        </View>
        <StatusBadge label={done ? 'Complété' : 'À faire'} done={done} />
      </View>
      {done ? (
        <Animated.View entering={FadeIn.duration(motion.reveal)} style={styles.reviewDone}>
          <CheckReveal visible size={18} color={dm.lavender} delay={200} />
          <Text style={styles.reviewDoneText}>Bilan terminé</Text>
          <TextButton label="Relire" tone="violet" onPress={onOpen} testID="open-review" style={styles.reread} />
        </Animated.View>
      ) : (
        <TextButton
          testID="open-review"
          label={status === 'draft' ? 'Reprendre mon bilan' : 'Écrire mon bilan'}
          icon={NotebookPen}
          tone="violet"
          onPress={onOpen}
          style={styles.reviewCta}
        />
      )}
    </GlassSurface>
  );
}

/** Personal Focus : la phrase de l'objectif et le conseil lié à l'obstacle, tirés de l'onboarding. */
export function PersonalFocus({ phrase, tip }: { phrase: string | null; tip: string | null }) {
  if (!phrase && !tip) return null;
  return (
    <View style={styles.personal} accessible accessibilityLabel={`Personal focus. ${phrase ?? ''} ${tip ?? ''}`}>
      <Text style={styles.personalLabel}>PERSONAL FOCUS</Text>
      {phrase ? (
        <Text style={styles.personalPhrase} maxFontSizeMultiplier={1.3}>
          {phrase}
        </Text>
      ) : null}
      {tip ? <Text style={type.caption}>{tip}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  momentum: { padding: space.lg, gap: space.lg, borderRadius: radius.xl },
  momentumLight: {
    borderRadius: radius.xl,
    backgroundImage: 'radial-gradient(circle at 92% 18%, rgba(151,133,255,0.22) 0%, rgba(151,133,255,0) 58%)',
  },
  momentumTop: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  momentumText: { flex: 1, gap: space.xs },
  count: { ...type.numeral, fontSize: 52, lineHeight: 58, letterSpacing: -2.4 },
  countTotal: { fontSize: 26, letterSpacing: -0.8, color: dm.textMuted },
  start: { ...type.heading, fontSize: 21, lineHeight: 26, letterSpacing: -0.5 },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  stat: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.sm },
  statDivider: { width: StyleSheet.hairlineWidth, alignSelf: 'stretch', backgroundColor: 'rgba(255,255,255,0.1)', marginHorizontal: space.md },
  statText: { gap: 2 },
  statLabel: { ...type.eyebrow, fontSize: 9.5, letterSpacing: 1.8, color: dm.textMuted },
  statValue: { ...type.heading, fontSize: 15 },
  empty: { padding: space.lg, gap: space.xs, borderRadius: radius.lg },
  emptyCta: { marginTop: space.md },
  add: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(185,171,255,0.3)',
    backgroundColor: 'rgba(151,133,255,0.05)',
  },
  addText: { ...type.caption, fontFamily: type.heading.fontFamily, fontSize: 14, color: dm.lavender },
  focus: { padding: space.lg, gap: space.xs, borderRadius: radius.xl },
  focusLight: {
    borderRadius: radius.xl,
    backgroundImage: 'radial-gradient(circle at 0% 100%, rgba(151,133,255,0.2) 0%, rgba(151,133,255,0) 60%)',
    boxShadow: 'inset 0 1px 0 rgba(185,171,255,0.16)',
  },
  focusHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: space.xxs },
  focusTime: { ...type.heading, fontSize: 15, fontVariant: ['tabular-nums'] },
  focusTimeLabel: { ...type.caption, color: dm.textMuted },
  focusTitle: { ...type.heading, fontSize: 20, lineHeight: 25, letterSpacing: -0.5 },
  focusCta: { marginTop: space.md },
  rescue: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.lg },
  zap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(151,133,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(151,133,255,0.35)',
    boxShadow: '0 0 18px -4px rgba(151,133,255,0.6)',
  },
  rescueText: { flex: 1, gap: 2 },
  review: { padding: space.lg, gap: space.sm, borderRadius: radius.lg },
  reviewHead: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
  reviewText: { flex: 1, gap: 2 },
  reviewDone: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  reviewDoneText: { ...type.heading, fontSize: 15, color: dm.lavender, flex: 1 },
  reread: { marginLeft: 'auto' },
  reviewCta: { alignSelf: 'flex-start' },
  personal: { gap: space.xs, paddingHorizontal: space.xxs },
  personalLabel: { ...type.eyebrow, color: dm.textMuted },
  personalPhrase: { ...type.heading, fontSize: 19, lineHeight: 26, letterSpacing: -0.4, color: dm.text },
});
