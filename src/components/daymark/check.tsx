import { useEffect } from 'react';
import Animated, { useAnimatedProps, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { motion } from '@/theme/daymark';

const AnimatedPath = Animated.createAnimatedComponent(Path);
/** Longueur du tracé de la coche (viewBox 24). */
const LENGTH = 22;

/**
 * Checkmark Reveal : la coche se trace d'un trait. Animations réduites : Reanimated applique directement l'état final.
 */
export function CheckReveal({
  visible,
  size = 16,
  color,
  strokeWidth = 2.6,
  delay = 0,
}: {
  visible: boolean;
  size?: number;
  color: string;
  strokeWidth?: number;
  delay?: number;
}) {
  const drawn = useSharedValue(visible ? 1 : 0);
  useEffect(() => {
    drawn.value = visible ? withDelay(delay, withTiming(1, { duration: motion.reveal, easing: motion.out })) : withTiming(0, { duration: motion.micro });
  }, [visible, delay, drawn]);
  const props = useAnimatedProps(() => ({ strokeDashoffset: LENGTH * (1 - drawn.value) }));
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" pointerEvents="none">
      <AnimatedPath
        d="M5 12.5l4.6 4.6L19.5 7"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        strokeDasharray={LENGTH}
        animatedProps={props}
      />
    </Svg>
  );
}
