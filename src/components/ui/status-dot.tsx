import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

/** Point de statut du thème Saas premium UI : un halo pulse tant que `live`, point fixe sinon ou si les animations sont réduites. */
export function StatusDot({ color, live = true }: { color: string; live?: boolean }) {
  const reduced = useReducedMotion();
  const pulse = useSharedValue(0);

  useEffect(() => {
    if (!live || reduced) {
      cancelAnimation(pulse);
      pulse.value = 0;
      return;
    }
    pulse.value = withRepeat(withTiming(1, { duration: 1600, easing: Easing.out(Easing.quad) }), -1, false);
    return () => cancelAnimation(pulse);
  }, [live, reduced, pulse]);

  const halo = useAnimatedStyle(() => ({
    opacity: live && !reduced ? 0.55 * (1 - pulse.value) : 0,
    transform: [{ scale: 1 + 1.6 * pulse.value }],
  }));

  return (
    <View style={styles.dot}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.round, { backgroundColor: color }, halo]} />
      <View style={[styles.dot, styles.round, { backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({ dot: { width: 8, height: 8 }, round: { borderRadius: 4 } });
