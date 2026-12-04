import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

/** Lumière d'ambiance du thème Saas premium UI : un halo bleu ciel en haut à droite, un voile bleu pâle en bas à gauche. */
// Bleu ciel et bleu pâle de l'accent du thème.
const SKY = '#8ec5ff';
const MIST = '#c5dbff';

export function AmbientBackground() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id={`${id}top`} cx="95%" cy="0%" rx="80%" ry="38%" fx="95%" fy="0%">
            <Stop offset="0" stopColor={SKY} stopOpacity={0.4} />
            <Stop offset="1" stopColor={SKY} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={`${id}bottom`} cx="0%" cy="100%" rx="90%" ry="45%" fx="0%" fy="100%">
            <Stop offset="0" stopColor={MIST} stopOpacity={0.45} />
            <Stop offset="1" stopColor={MIST} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id}bottom)`} />
        <Rect width="100%" height="100%" fill={`url(#${id}top)`} />
      </Svg>
    </View>
  );
}
