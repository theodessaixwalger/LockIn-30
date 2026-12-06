import { useLocalSearchParams, useRouter } from 'expo-router';
import Clock from 'lucide-react-native/icons/clock';
import Plus from 'lucide-react-native/icons/plus';
import Trash2 from 'lucide-react-native/icons/trash-2';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Chip, TextButton } from '@/components/daymark/controls';
import { DaymarkCTA } from '@/components/daymark/cta';
import { DaymarkField } from '@/components/daymark/field';
import { MinutesSheet } from '@/components/daymark/minutes-sheet';
import { Reveal } from '@/components/daymark/motion';
import { DaymarkScreen, ScreenHeader } from '@/components/daymark/screen';
import { CATEGORY_ICONS } from '@/components/tasks/category';
import { CATEGORY_LABELS, DESCRIPTION_MAX, MAX_DAILY_TASKS, MAX_TASK_MINUTES, TASK_DURATIONS } from '@/constants';
import { usePriorityForm } from '@/hooks/use-priority-form';
import { TITLE_MAX } from '@/services/taskService';
import { dm, motion, space, type } from '@/theme/daymark';
import type { Category } from '@/types';
import { formatDuration } from '@/utils/dates';

const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[];
const pad = (n: number) => String(n).padStart(2, '0');

/** 08 — Create Priority : une intention devient une priorité du jour. Même formulaire pour la modifier. */
export default function PriorityScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const form = usePriorityForm(id ?? 'new');
  const { fields, set } = form;
  const [custom, setCustom] = useState(false);
  const [describing, setDescribing] = useState(fields.description.length > 0);
  const preset = fields.minutes != null && TASK_DURATIONS.includes(fields.minutes);
  const label = form.isNew ? 'Ajouter à ma journée' : 'Enregistrer les modifications';
  const header = <ScreenHeader section="TODAY" onBack={() => router.back()} />;

  if (form.missing)
    return (
      <DaymarkScreen variant="today" header={header}>
        <Text style={type.heading}>Cette priorité n’existe plus.</Text>
        <Text style={type.caption}>Elle a peut-être été supprimée.</Text>
      </DaymarkScreen>
    );

  return (
    <DaymarkScreen
      testID="priority-form"
      variant="today"
      header={header}
      error={form.failure}
      keyboardAction={{ label, onPress: form.save, disabled: !form.canSave }}
      footer={<DaymarkCTA testID="task-save" label={label} disabled={!form.canSave} state={form.state} feedback="none" onPress={form.save} />}
    >
      <Reveal style={styles.slots}>
        <Text style={styles.mode}>{form.isNew ? 'NOUVELLE PRIORITÉ' : 'MODIFIER LA PRIORITÉ'}</Text>
        <View style={styles.slotRow} accessible accessibilityLabel={`Priorité ${form.slot} sur ${MAX_DAILY_TASKS}`}>
          {Array.from({ length: MAX_DAILY_TASKS }, (_, i) => (
            <View
              key={i}
              style={[styles.diamond, i < form.count && styles.diamondFilled, i === form.slot - 1 && styles.diamondCurrent]}
            />
          ))}
          <Text style={styles.slotText}>
            {pad(form.slot)} / {pad(MAX_DAILY_TASKS)} PRIORITIES
          </Text>
        </View>
      </Reveal>

      <View style={styles.intro}>
        <Reveal index={1}>
          <Text style={type.eyebrow}>MAKE IT HAPPEN</Text>
        </Reveal>
        <Reveal index={2}>
          <Text style={type.displayMedium} role="heading" maxFontSizeMultiplier={1.25}>
            Qu’est-ce qui compte pour toi aujourd’hui ?
          </Text>
        </Reveal>
        <Reveal index={3}>
          <Text style={type.body}>Choisis une action importante et donne-lui la place qu’elle mérite.</Text>
        </Reveal>
      </View>

      {form.full ? (
        <Text style={styles.notice} role="alert">
          Tu as déjà {MAX_DAILY_TASKS} priorités aujourd’hui. C’est le maximum, pour rester sur l’essentiel.
        </Text>
      ) : null}

      <Reveal index={4}>
        <DaymarkField
          testID="task-title"
          label="NOM DE LA PRIORITÉ"
          value={fields.title}
          onChangeText={set.title}
          placeholder="Exemple : Terminer mon projet de fin d’année"
          maxLength={TITLE_MAX}
          autoFocus={form.isNew && !form.full}
          returnKeyType="done"
          submitBehavior="blurAndSubmit"
          error={form.errors.title}
        />
      </Reveal>

      <Reveal index={5} style={styles.group}>
        <Text style={styles.label}>
          CATÉGORIE <Text style={styles.optional}>· FACULTATIF</Text>
        </Text>
        <View style={styles.chips} role="radiogroup" accessibilityLabel="Catégorie">
          {CATEGORIES.map((value) => (
            <Chip
              key={value}
              testID={`category-${value}`}
              label={CATEGORY_LABELS[value]}
              icon={CATEGORY_ICONS[value]}
              selected={fields.category === value}
              // Toucher la catégorie choisie la retire : elle reste facultative.
              onPress={() => set.category(fields.category === value ? null : value)}
            />
          ))}
        </View>
      </Reveal>

      <Reveal index={6} style={styles.group}>
        <Text style={styles.label}>
          DURÉE ESTIMÉE <Text style={styles.optional}>· FACULTATIF</Text>
        </Text>
        <View style={styles.chips} role="radiogroup" accessibilityLabel="Durée estimée">
          {TASK_DURATIONS.map((minutes) => (
            <Chip
              key={minutes}
              testID={`duration-${minutes}`}
              label={`${minutes} min`}
              selected={fields.minutes === minutes}
              onPress={() => set.minutes(fields.minutes === minutes ? null : minutes)}
            />
          ))}
          <Chip
            testID="duration-custom"
            icon={Clock}
            label={fields.minutes != null && !preset ? formatDuration(fields.minutes) : 'Personnalisée'}
            accessibilityLabel={fields.minutes != null && !preset ? `Durée personnalisée : ${formatDuration(fields.minutes)}` : 'Durée personnalisée'}
            selected={fields.minutes != null && !preset}
            onPress={() => setCustom(true)}
          />
        </View>
        {form.errors.estimatedDuration ? <Text style={styles.error}>{form.errors.estimatedDuration}</Text> : null}
      </Reveal>

      <Reveal index={7}>
        {describing ? (
          <Animated.View entering={FadeIn.duration(motion.reveal)}>
            <DaymarkField
              testID="task-description"
              label="DESCRIPTION"
              value={fields.description}
              onChangeText={set.description}
              placeholder="Ce qu’il faut savoir pour t’y mettre"
              maxLength={DESCRIPTION_MAX}
              multiline
              minHeight={110}
              autoFocus={fields.description.length === 0}
              error={form.errors.description}
            />
          </Animated.View>
        ) : (
          <TextButton testID="add-description" label="Ajouter une description" icon={Plus} tone="violet" onPress={() => setDescribing(true)} style={styles.left} />
        )}
      </Reveal>

      {!form.isNew ? (
        <TextButton testID="task-delete" label="Supprimer cette priorité" icon={Trash2} tone="danger" onPress={form.remove} style={styles.left} />
      ) : null}

      <MinutesSheet
        visible={custom}
        title="Combien de temps lui donnes-tu ?"
        initial={preset ? null : fields.minutes}
        min={1}
        max={MAX_TASK_MINUTES}
        onClose={() => setCustom(false)}
        onConfirm={(minutes) => {
          set.minutes(minutes);
          setCustom(false);
        }}
      />
    </DaymarkScreen>
  );
}

const styles = StyleSheet.create({
  slots: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm, flexWrap: 'wrap' },
  mode: { ...type.eyebrow, color: dm.text, fontSize: 10.5 },
  slotRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  diamond: {
    width: 9,
    height: 9,
    transform: [{ rotate: '45deg' }],
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    borderRadius: 1.5,
  },
  diamondFilled: { backgroundColor: dm.lavender, borderColor: dm.lavender },
  diamondCurrent: { borderColor: dm.violet, backgroundColor: 'rgba(151,133,255,0.35)', boxShadow: '0 0 10px rgba(151,133,255,0.9)' },
  slotText: { ...type.eyebrow, fontSize: 10, letterSpacing: 1.6, color: dm.textMuted, marginLeft: 4, fontVariant: ['tabular-nums'] },
  intro: { gap: space.sm },
  notice: { ...type.caption, color: dm.lavender },
  group: { gap: space.sm },
  label: { ...type.eyebrow, color: dm.textSecondary, fontSize: 11 },
  optional: { color: dm.textMuted },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  error: { ...type.caption, color: dm.danger },
  left: { alignSelf: 'flex-start' },
});
