import Pencil from 'lucide-react-native/icons/pencil';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';
import { CheckReveal } from '@/components/daymark/check';
import { haptic, usePressScale, useSelection } from '@/components/daymark/motion';
import { dm, radius, space, type } from '@/theme/daymark';
import type { Task } from '@/types';
import { CATEGORY_ICONS, taskMeta } from './category';

/**
 * Carte de priorité : numéro, titre, catégorie et durée si renseignées, cercle de validation, modification.
 * Terminée : fond légèrement violet, cercle rempli, coche tracée, titre atténué.
 */
export function PriorityCard({
  task,
  index,
  onToggle,
  onEdit,
}: {
  task: Task;
  index: number;
  onToggle(): void;
  onEdit(): void;
}) {
  const done = task.completed === 1;
  const progress = useSelection(done);
  const press = usePressScale(0.98);
  const meta = taskMeta(task);
  const Icon = task.category ? CATEGORY_ICONS[task.category] : null;
  const number = String(index + 1).padStart(2, '0');

  const card = useAnimatedStyle(() => ({
    borderColor: interpolateColor(progress.value, [0, 1], ['rgba(255,255,255,0.08)', 'rgba(151,133,255,0.32)']),
    backgroundColor: interpolateColor(progress.value, [0, 1], ['rgba(19,21,28,0.78)', 'rgba(39,34,66,0.72)']),
  }));
  const fill = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: 0.6 + 0.4 * progress.value }],
  }));
  const ring = useAnimatedStyle(() => ({
    borderColor: interpolateColor(progress.value, [0, 1], ['rgba(255,255,255,0.24)', 'rgba(151,133,255,0.9)']),
  }));

  return (
    <Animated.View style={[styles.card, card, press.style]} testID={`task-${task.id}`}>
      <Pressable
        style={styles.body}
        role="button"
        accessibilityLabel={`Priorité ${index + 1} : ${task.title}${meta ? `, ${meta}` : ''}${done ? ', terminée' : ''}`}
        accessibilityHint="Modifier la priorité"
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        onPress={() => {
          haptic.tap();
          onEdit();
        }}
      >
        <Text style={[styles.number, done && { color: dm.lavender }]}>{number}</Text>
        <View style={styles.text}>
          <Text style={[styles.title, done && styles.titleDone]} numberOfLines={2} maxFontSizeMultiplier={1.4}>
            {task.title}
          </Text>
          {meta ? (
            <View style={styles.metaRow}>
              {Icon ? <Icon size={13} color={dm.textMuted} strokeWidth={2} /> : null}
              <Text style={styles.meta} maxFontSizeMultiplier={1.4}>
                {meta}
              </Text>
            </View>
          ) : null}
        </View>
        <Pencil size={15} color={dm.textMuted} strokeWidth={1.9} />
      </Pressable>
      <Pressable
        testID={`task-${task.id}-toggle`}
        role="checkbox"
        aria-checked={done}
        accessibilityLabel={done ? `Marquer « ${task.title} » comme à faire` : `Marquer « ${task.title} » comme terminée`}
        hitSlop={8}
        onPress={() => {
          if (done) haptic.select();
          else haptic.success();
          onToggle();
        }}
        style={styles.toggle}
      >
        <Animated.View style={[styles.circle, ring]}>
          <Animated.View style={[styles.fill, fill]} />
          <CheckReveal visible={done} size={16} color={dm.deep} strokeWidth={3} />
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05), 0 14px 28px -18px rgba(0,0,0,0.9)',
  },
  body: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.md, paddingLeft: space.md },
  number: { ...type.eyebrow, fontSize: 11, color: dm.textMuted, fontVariant: ['tabular-nums'], width: 22 },
  text: { flex: 1, gap: 3 },
  title: { ...type.heading },
  titleDone: { color: dm.textSecondary, opacity: 0.72 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  meta: { ...type.caption, fontSize: 12.5, color: dm.textMuted },
  toggle: { paddingHorizontal: space.md, paddingVertical: space.md },
  circle: { width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  fill: {
    position: 'absolute',
    top: -1.5,
    left: -1.5,
    right: -1.5,
    bottom: -1.5,
    borderRadius: 14,
    backgroundColor: dm.violet,
    boxShadow: '0 0 14px rgba(151,133,255,0.65)',
  },
});
