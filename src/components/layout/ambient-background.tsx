import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

/** Lumière d'ambiance du thème Saas premium UI sur fond noir : un halo bleu électrique en haut à droite, un voile bleu ciel en bas à gauche. */
// Bleu du halo (glow) et bleu ciel de l'accent du thème.
const GLOW = '#4f7bff';
const SKY = '#8ec5ff';

export function AmbientBackground() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id={`${id}top`} cx="95%" cy="0%" rx="80%" ry="38%" fx="95%" fy="0%">
            <Stop offset="0" stopColor={GLOW} stopOpacity={0.24} />
            <Stop offset="1" stopColor={GLOW} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={`${id}bottom`} cx="0%" cy="100%" rx="90%" ry="45%" fx="0%" fy="100%">
            <Stop offset="0" stopColor={SKY} stopOpacity={0.08} />
            <Stop offset="1" stopColor={SKY} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id}bottom)`} />
        <Rect width="100%" height="100%" fill={`url(#${id}top)`} />
      </Svg>
    </View>
  );
}
