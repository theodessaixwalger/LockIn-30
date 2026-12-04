import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '@/lib/theme';

/** Lumière d'ambiance discrète derrière l'écran : un halo lime en haut, une brume vert forêt en bas. */
export function AmbientBackground() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id={`${id}top`} cx="90%" cy="0%" rx="85%" ry="40%" fx="90%" fy="0%">
            <Stop offset="0" stopColor={colors.primary} stopOpacity={0.12} />
            <Stop offset="1" stopColor={colors.primary} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={`${id}bottom`} cx="0%" cy="100%" rx="100%" ry="55%" fx="0%" fy="100%">
            <Stop offset="0" stopColor={colors.card} stopOpacity={0.9} />
            <Stop offset="1" stopColor={colors.card} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id}bottom)`} />
        <Rect width="100%" height="100%" fill={`url(#${id}top)`} />
      </Svg>
    </View>
  );
}
