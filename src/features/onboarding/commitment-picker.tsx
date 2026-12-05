import { useCallback, useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { haptic, useSelection } from '@/components/daymark/motion';
import { DURATIONS, type Minutes } from '@/services/onboardingService';
import { dm, type } from '@/theme/daymark';

const ITEM = 96;
const COUNT = DURATIONS.length;

/**
 * CommitmentPicker : sélecteur horizontal. L'élément centré est plus grand, ses voisins restent visibles en partie.
 * On glisse (aimantation native sur chaque durée) ou on touche une durée. Rien n'est choisi tant que l'utilisateur
 * n'a pas agi : la position de départ ne vaut pas sélection.
 */
export function CommitmentPicker({ value, onChange }: { value: Minutes | null; onChange(value: Minutes): void }) {
  const { width } = useWindowDimensions();
  const ref = useAnimatedRef<Animated.ScrollView>();
  const start = Math.max(0, DURATIONS.findIndex((d) => d.value === value));
  const x = useSharedValue(start * ITEM);
  const dragging = useSharedValue(false);
  const last = useSharedValue(value === null ? -1 : start);

  // Le gestionnaire de défilement vit sur le fil UI : il appelle toujours le dernier onChange.
  const latest = useRef(onChange);
  useEffect(() => {
    latest.current = onChange;
  });
  const emit = useCallback((index: number) => {
    haptic.select();
    latest.current(DURATIONS[index].value);
  }, []);

  const onScroll = useAnimatedScrollHandler({
    onBeginDrag: () => {
      dragging.value = true;
    },
    onScroll: (event) => {
      x.value = event.contentOffset.x;
      if (!dragging.value) return;
      const index = Math.min(Math.max(Math.round(event.contentOffset.x / ITEM), 0), COUNT - 1);
      if (index !== last.value) {
        last.value = index;
        scheduleOnRN(emit, index);
      }
    },
  });

  const select = (index: number) => {
    // Défilement programmé : ses positions intermédiaires ne doivent rien sélectionner.
    dragging.value = false;
    ref.current?.scrollTo({ x: index * ITEM, animated: true });
    if (index !== last.value || value === null) {
      last.value = index;
      emit(index);
    }
  };

  return (
    <Animated.ScrollView
      ref={ref}
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={ITEM}
      decelerationRate="fast"
      onScroll={onScroll}
      scrollEventThrottle={16}
      onLayout={() => ref.current?.scrollTo({ x: start * ITEM, animated: false })}
      contentContainerStyle={{ paddingHorizontal: (width - ITEM) / 2, paddingVertical: 14 }}
      role="radiogroup"
      accessibilityLabel="Temps quotidien"
    >
      {DURATIONS.map((option, index) => (
        <Item key={option.value} index={index} x={x} selected={option.value === value} onPress={() => select(index)} />
      ))}
    </Animated.ScrollView>
  );
}

function Item({ index, x, selected, onPress }: { index: number; x: SharedValue<number>; selected: boolean; onPress(): void }) {
  const option = DURATIONS[index];
  const on = useSelection(selected);
  const place = useAnimatedStyle(() => {
    const distance = Math.abs(x.value - index * ITEM) / ITEM;
    return {
      opacity: interpolate(distance, [0, 1, 2], [1, 0.5, 0.25], Extrapolation.CLAMP),
      transform: [{ scale: interpolate(distance, [0, 1, 2], [1, 0.76, 0.64], Extrapolation.CLAMP) }],
    };
  });
  const outline = useAnimatedStyle(() => ({ opacity: on.value }));
  const color = selected ? dm.violet : dm.textLavender;

  return (
    <Pressable
      testID={`duration-${option.value}`}
      role="radio"
      aria-checked={selected}
      accessibilityLabel={option.summary.replace(' par jour', '')}
      onPress={onPress}
      style={styles.slot}
    >
      <Animated.View style={[styles.capsule, place]}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.outline, outline]} />
        <Text style={[styles.amount, { color }]} maxFontSizeMultiplier={1.2}>
          {option.amount}
        </Text>
        <Text style={[styles.unit, { color }]} maxFontSizeMultiplier={1.2}>
          {option.unit}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  slot: { width: ITEM, alignItems: 'center' },
  capsule: {
    width: 84,
    height: 100,
    borderRadius: 30,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(19,21,28,0.75)',
    backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.01) 100%)',
  },
  outline: {
    borderRadius: 30,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: 'rgba(185,171,255,0.85)',
    backgroundColor: 'rgba(151,133,255,0.1)',
    boxShadow: '0 0 22px rgba(151,133,255,0.45), inset 0 1px 0 rgba(255,255,255,0.18)',
  },
  amount: { ...type.displayMedium, fontSize: 32, lineHeight: 36, letterSpacing: -1, fontVariant: ['tabular-nums'] },
  unit: { ...type.eyebrow, fontSize: 10, letterSpacing: 1.6 },
});
