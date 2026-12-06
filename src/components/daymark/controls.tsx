import type { LucideIcon } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { dm, motion, radius, space, type } from '@/theme/daymark';
import { CheckReveal } from './check';
import { haptic, usePressScale, useSelection } from './motion';

/** Puce de choix : icône et libellé ; choisie, elle s'éclaire de violet (bord, fond, icône) en ressort. */
export function Chip({
  label,
  icon: Icon,
  selected,
  onPress,
  accessibilityLabel,
  testID,
  style,
  vertical = false,
}: {
  label: string;
  icon?: LucideIcon;
  selected: boolean;
  onPress(): void;
  accessibilityLabel?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
  /** Tuile : icône au-dessus du libellé, pour une rangée de choix de même largeur. */
  vertical?: boolean;
}) {
  const progress = useSelection(selected);
  const press = usePressScale(0.95);
  const frame = useAnimatedStyle(() => ({
    borderColor: interpolateColor(progress.value, [0, 1], ['rgba(255,255,255,0.09)', 'rgba(151,133,255,0.66)']),
    backgroundColor: interpolateColor(progress.value, [0, 1], ['rgba(19,21,28,0.72)', 'rgba(151,133,255,0.17)']),
  }));
  const glow = useAnimatedStyle(() => ({ opacity: progress.value }));
  const color = selected ? dm.lavender : dm.textSecondary;
  return (
    <Animated.View style={[press.style, style]}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.chipGlow, vertical && styles.tileRadius, glow]} />
      <Pressable
        testID={testID}
        role="radio"
        aria-checked={selected}
        accessibilityLabel={accessibilityLabel ?? label}
        hitSlop={4}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        onPress={() => {
          haptic.select();
          onPress();
        }}
      >
        <Animated.View style={[styles.chip, vertical && styles.tile, frame]}>
          {Icon ? <Icon size={vertical ? 22 : 16} color={color} strokeWidth={vertical ? 1.8 : 1.9} /> : null}
          <Text
            style={[styles.chipText, { color: selected ? dm.text : dm.textSecondary }]}
            maxFontSizeMultiplier={1.4}
            numberOfLines={vertical ? 1 : undefined}
            adjustsFontSizeToFit={vertical}
          >
            {label}
          </Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

/** Sélecteur segmenté : un curseur violet glisse sous le choix actif. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  testID,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange(value: T): void;
  accessibilityLabel: string;
  testID?: string;
}) {
  const [width, setWidth] = useState(0);
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  const position = useSharedValue(index);
  useEffect(() => {
    position.value = withSpring(index, motion.press);
  }, [index, position]);
  const segment = (width - 2 * PAD) / options.length;
  const thumb = useAnimatedStyle(() => ({ width: segment, transform: [{ translateX: position.value * segment }] }));

  return (
    <View
      testID={testID}
      role="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={styles.track}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      {width ? <Animated.View pointerEvents="none" style={[styles.thumb, thumb]} /> : null}
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            testID={testID && `${testID}-${option.value}`}
            role="radio"
            aria-checked={selected}
            accessibilityLabel={option.label}
            // Rappelé même déjà choisi : une option « personnalisée » se rouvre pour être modifiée.
            onPress={() => {
              if (!selected) haptic.select();
              onChange(option.value);
            }}
            style={styles.segment}
          >
            <Text style={[styles.segmentText, selected && styles.segmentOn]} maxFontSizeMultiplier={1.3}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const TONES = { muted: dm.textSecondary, violet: dm.lavender, danger: dm.danger };

/** Action secondaire discrète, en texte. */
export function TextButton({
  label,
  onPress,
  icon: Icon,
  tone = 'muted',
  testID,
  style,
}: {
  label: string;
  onPress(): void;
  icon?: LucideIcon;
  tone?: keyof typeof TONES;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const press = usePressScale(0.96);
  const color = TONES[tone];
  return (
    <Animated.View style={[press.style, style]}>
      <Pressable
        testID={testID}
        role="button"
        accessibilityLabel={label}
        hitSlop={10}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        onPress={() => {
          haptic.tap();
          onPress();
        }}
        style={styles.textButton}
      >
        {Icon ? <Icon size={16} color={color} strokeWidth={2} /> : null}
        <Text style={[styles.textButtonText, { color }]} maxFontSizeMultiplier={1.4}>
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

/** Statut (bilan à faire, complété, brouillon) : contour discret, lavande pleine avec une coche une fois fait. */
export function StatusBadge({ label, done = false }: { label: string; done?: boolean }) {
  return (
    <View style={[styles.badge, done && styles.badgeDone]}>
      {done ? <CheckReveal visible size={12} color={dm.deep} strokeWidth={3.4} /> : null}
      <Text style={[styles.badgeText, done && { color: dm.deep }]} maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
    </View>
  );
}

/** Pastille d'état (FOCUS ACTIVE, SESSION PAUSED…) ; `live` : son point respire. */
export function StatusPill({ label, live = false }: { label: string; live?: boolean }) {
  const reduced = useReducedMotion();
  const pulse = useSharedValue(1);
  useEffect(() => {
    if (!live || reduced) return;
    pulse.value = withRepeat(withTiming(0.35, { duration: 1100, easing: motion.inOut }), -1, true);
    return () => {
      cancelAnimation(pulse);
      pulse.value = 1;
    };
  }, [live, reduced, pulse]);
  const dot = useAnimatedStyle(() => ({ opacity: pulse.value }));
  return (
    <View style={styles.pill} accessibilityRole="text" accessibilityLabel={label}>
      <Animated.View style={[styles.dot, !live && styles.dotIdle, dot]} />
      <Text style={styles.pillText}>{label}</Text>
    </View>
  );
}

const PAD = 4;

const styles = StyleSheet.create({
  chip: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  chipGlow: { borderRadius: radius.pill, boxShadow: '0 0 18px -4px rgba(151,133,255,0.55)' },
  chipText: { ...type.caption, fontFamily: type.heading.fontFamily, fontSize: 14 },
  tile: { flexDirection: 'column', justifyContent: 'center', minHeight: 78, gap: 6, paddingHorizontal: space.xxs, borderRadius: radius.md },
  tileRadius: { borderRadius: radius.md },
  track: {
    flexDirection: 'row',
    padding: PAD,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: dm.glassBorder,
    backgroundColor: 'rgba(13,15,20,0.72)',
  },
  thumb: {
    position: 'absolute',
    top: PAD,
    bottom: PAD,
    left: PAD,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(151,133,255,0.55)',
    backgroundImage: 'linear-gradient(180deg, rgba(151,133,255,0.32) 0%, rgba(118,101,219,0.2) 100%)',
    boxShadow: 'inset 0 1px 0 rgba(205,196,255,0.25), 0 0 18px -4px rgba(151,133,255,0.6)',
  },
  segment: { flex: 1, minHeight: 38, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xs },
  segmentText: { ...type.caption, fontFamily: type.heading.fontFamily, color: dm.textMuted },
  segmentOn: { color: dm.text },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: space.sm,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  badgeDone: { backgroundColor: dm.lavender, borderColor: dm.lavender },
  badgeText: { ...type.eyebrow, fontSize: 9.5, letterSpacing: 1.4, color: dm.textSecondary },
  pill: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(151,133,255,0.35)',
    backgroundColor: 'rgba(151,133,255,0.1)',
  },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: dm.violet, boxShadow: '0 0 8px rgba(151,133,255,0.9)' },
  dotIdle: { backgroundColor: dm.textMuted, boxShadow: 'none' },
  pillText: { ...type.eyebrow, fontSize: 10, letterSpacing: 1.8, color: dm.lavender },
  textButton: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.xs },
  textButtonText: { ...type.caption, fontFamily: type.heading.fontFamily, fontSize: 14 },
});
