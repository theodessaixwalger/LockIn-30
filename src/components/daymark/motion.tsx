import { useEffect, useId, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { motion } from '@/theme/daymark';

// Un development build compilé avant l'ajout d'expo-haptics n'a pas le module natif : pas de vibration plutôt qu'un plantage.
let Haptics: typeof import('expo-haptics') | undefined;
try {
  Haptics = require('expo-haptics');
} catch {
  Haptics = undefined;
}

const run = (feedback?: () => Promise<void>) => void feedback?.().catch(() => {});
const H = Haptics;

/** Retours haptiques légers (Style.md §18), silencieux là où l'appareil ne les prend pas en charge. */
export const haptic = {
  select: () => run(H?.selectionAsync),
  tap: () => run(H && (() => H.impactAsync(H.ImpactFeedbackStyle.Light))),
  success: () => run(H && (() => H.notificationAsync(H.NotificationFeedbackType.Success))),
  warn: () => run(H && (() => H.notificationAsync(H.NotificationFeedbackType.Warning))),
};

/** Identifiant utilisable dans une url(#…) SVG. */
export function useSvgId() {
  return useId().replace(/[^a-zA-Z0-9]/g, '');
}

/**
 * Staggered Reveal : l'élément monte de quelques points en apparaissant, `index` décale son entrée.
 * Animations réduites : un simple fondu.
 */
export function Reveal({
  index = 0,
  delay = 0,
  children,
  style,
}: {
  index?: number;
  delay?: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const reduced = useReducedMotion();
  const at = delay + index * motion.stagger;
  // Préréglage tel quel : sur le web, Reanimated fige en position absolue les entrées modifiées par withInitialValues.
  const entering = reduced
    ? FadeIn.duration(motion.small).delay(at).reduceMotion(ReduceMotion.Never)
    : FadeInDown.duration(motion.reveal).delay(at).easing(motion.out);
  return (
    <Animated.View entering={entering} style={style}>
      {children}
    </Animated.View>
  );
}

/**
 * ScreenTransition : fondu, légère translation horizontale et échelle de 0,98 à 1 (Style.md §17).
 * `direction` (1 : suivant, -1 : précédent) est lue au moment de l'animation : l'écran qui sort suit le bon sens.
 */
export function screenEnter(direction: SharedValue<number>, reduced: boolean) {
  return () => {
    'worklet';
    return {
      initialValues: { opacity: 0, transform: [{ translateX: reduced ? 0 : 28 * direction.value }, { scale: reduced ? 1 : 0.98 }] },
      animations: {
        opacity: withTiming(1, { duration: 320, reduceMotion: ReduceMotion.Never }),
        transform: [{ translateX: withSpring(0, motion.settle) }, { scale: withSpring(1, motion.settle) }],
      },
    };
  };
}

export function screenExit(direction: SharedValue<number>, reduced: boolean) {
  return () => {
    'worklet';
    const timing = { duration: 240, easing: motion.inOut };
    return {
      initialValues: { opacity: 1, transform: [{ translateX: 0 }, { scale: 1 }] },
      animations: {
        opacity: withTiming(0, { duration: 200, reduceMotion: ReduceMotion.Never }),
        transform: [
          { translateX: withTiming(reduced ? 0 : -28 * direction.value, timing) },
          { scale: withTiming(reduced ? 1 : 0.98, timing) },
        ],
      },
    };
  };
}

/** AnimatedSelection : 0 → 1 quand `on` devient vrai ; bordures, surfaces, halo et coche s'y accrochent. */
export function useSelection(on: boolean) {
  const progress = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    progress.value = withTiming(on ? 1 : 0, { duration: motion.small, easing: motion.out });
  }, [on, progress]);
  return progress;
}

/** Compression au toucher, relâchement en ressort. */
export function usePressScale(to = 0.97) {
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return {
    style,
    onPressIn: () => {
      scale.value = withSpring(to, motion.press);
    },
    onPressOut: () => {
      scale.value = withSpring(1, motion.press);
    },
  };
}
