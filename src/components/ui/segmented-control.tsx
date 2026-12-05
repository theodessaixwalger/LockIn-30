import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import type { Choice } from '@/components/ui/choice-chips';
import { Text } from '@/components/ui/text';
import { surface } from '@/lib/theme';
import { cn } from '@/lib/utils';

const PAD = 4;
/** Courbe « ios » et durée des onglets du thème Saas premium UI. */
const EASE_IOS = Easing.bezier(0.32, 0.72, 0, 1);

/** Contrôle segmenté du thème Saas premium UI, recréé en React Native : une pastille grise en relief glisse sous l'option choisie. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: {
  options: readonly Choice<T>[];
  value: T;
  onChange(value: NoInfer<T>): void;
  accessibilityLabel?: string;
}) {
  const [width, setWidth] = useState(0);
  const reduced = useReducedMotion();
  const index = Math.max(0, options.findIndex((option) => option.value === value));
  const segment = width ? (width - PAD * 2) / options.length : 0;
  const x = useSharedValue(0);
  const placed = useRef(false);

  useEffect(() => {
    if (!segment) return;
    // Première mesure : la pastille se pose sans glisser depuis la gauche.
    x.value = placed.current && !reduced ? withTiming(index * segment, { duration: 450, easing: EASE_IOS }) : index * segment;
    placed.current = true;
  }, [index, segment, reduced, x]);

  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View
      role="radiogroup"
      accessibilityLabel={accessibilityLabel}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      className="flex-row rounded-full bg-secondary p-1"
    >
      {segment ? (
        <Animated.View
          pointerEvents="none"
          style={[
            { position: 'absolute', top: PAD, bottom: PAD, left: PAD, width: segment, borderRadius: 999, backgroundColor: '#34343a' },
            surface.chip,
            slide,
          ]}
        />
      ) : null}
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            role="radio"
            aria-checked={selected}
            accessibilityLabel={option.label}
            onPress={() => onChange(option.value)}
            className="min-h-11 flex-1 items-center justify-center rounded-full px-2"
          >
            <Text className={cn('text-[15px] font-medium', selected ? 'text-foreground' : 'text-muted-foreground')}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
