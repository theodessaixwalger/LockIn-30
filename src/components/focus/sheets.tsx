import Sparkles from 'lucide-react-native/icons/sparkles';
import Target from 'lucide-react-native/icons/target';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { TextButton } from '@/components/daymark/controls';
import { DaymarkCTA } from '@/components/daymark/cta';
import { GlassBottomSheet, GlassSelectionCard } from '@/components/daymark/glass';
import { CATEGORY_ICONS, taskMeta } from '@/components/tasks/category';
import { space, type } from '@/theme/daymark';
import type { Task } from '@/types';
import { formatDuration } from '@/utils/dates';

/** « Quelle priorité veux-tu travailler ? » : les priorités non terminées du jour, ou une session libre. */
export function TaskPickerSheet({
  visible,
  tasks,
  selected,
  onSelect,
  onClose,
}: {
  visible: boolean;
  tasks: Task[];
  selected: number | null;
  onSelect(taskId: number | null): void;
  onClose(): void;
}) {
  return (
    <GlassBottomSheet visible={visible} onClose={onClose}>
      <Text style={type.eyebrow}>PRIORITÉ ASSOCIÉE</Text>
      <Text style={styles.title}>Quelle priorité veux-tu travailler ?</Text>
      <ScrollView style={styles.list} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        {tasks.map((task) => (
          <GlassSelectionCard
            key={task.id}
            testID={`pick-task-${task.id}`}
            title={task.title}
            description={taskMeta(task) || undefined}
            icon={task.category ? CATEGORY_ICONS[task.category] : Target}
            selected={selected === task.id}
            onPress={() => onSelect(task.id)}
          />
        ))}
        <GlassSelectionCard
          testID="pick-free"
          title="Session libre"
          description="Sans priorité associée."
          icon={Sparkles}
          selected={selected == null}
          onPress={() => onSelect(null)}
        />
      </ScrollView>
    </GlassBottomSheet>
  );
}

/**
 * « Tu souhaites terminer ? » : avant l'échéance, enregistrer le temps accompli ou annuler. Sous une minute de travail,
 * il n'y a rien à enregistrer : seule l'annulation est proposée.
 */
export function FinishSheet({
  visible,
  elapsedMs,
  canRecord,
  onRecord,
  onCancelSession,
  onClose,
}: {
  visible: boolean;
  elapsedMs: number;
  canRecord: boolean;
  onRecord(): void;
  onCancelSession(): void;
  onClose(): void;
}) {
  const done = formatDuration(Math.floor(elapsedMs / 60_000));
  return (
    <GlassBottomSheet visible={visible} onClose={onClose}>
      <Text style={type.eyebrow}>FIN ANTICIPÉE</Text>
      <Text style={styles.title}>Tu souhaites terminer ?</Text>
      <Text style={type.body}>
        {canRecord
          ? `Tu as accompli ${done} de focus. Enregistre ce temps, ou annule la session : elle ne comptera pas.`
          : 'Moins d’une minute de travail : il n’y a encore rien à enregistrer.'}
      </Text>
      <View style={styles.actions}>
        {canRecord ? <DaymarkCTA testID="finish-record" label="Terminer et enregistrer" icon={null} onPress={onRecord} /> : null}
        <TextButton testID="finish-cancel" label="Annuler la session" tone="danger" onPress={onCancelSession} />
        <TextButton testID="finish-continue" label="Continuer ma session" onPress={onClose} />
      </View>
    </GlassBottomSheet>
  );
}

const styles = StyleSheet.create({
  title: { ...type.heading, fontSize: 21, lineHeight: 26, letterSpacing: -0.4 },
  list: { maxHeight: 360 },
  listContent: { gap: space.xs },
  actions: { gap: space.xs, marginTop: space.xs },
});
