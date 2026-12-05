import { useEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '@/lib/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Rail de l'anneau sur fond sombre (démo « habitudes » du thème Saas premium UI). */
export const TRACK = 'rgba(255, 255, 255, 0.1)';

const clamp = (value: number) => Math.min(1, Math.max(0, value));

interface RingProps {
  /** De 0 à 1. */
  value: number;
  size: number;
  stroke?: number;
  color?: string;
  trackColor?: string;
  /** Avance régulière (minuteur) plutôt qu'un ralenti en fin de course. */
  linear?: boolean;
  duration?: number;
  children?: ReactNode;
}

/** Anneau de progression en SVG, contenu centré. (L'anneau PanelUI dépend d'Uniwind, hors de cette stack.) */
export function Ring({
  value,
  size,
  stroke = 8,
  color = colors.brand,
  trackColor = TRACK,
  linear = false,
  duration = 700,
  children,
}: RingProps) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = useSharedValue(clamp(value));
  const reduced = useReducedMotion();

  useEffect(() => {
    progress.value = reduced
      ? clamp(value)
      : withTiming(clamp(value), { duration, easing: linear ? Easing.linear : Easing.out(Easing.cubic) });
  }, [value, duration, linear, reduced, progress]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value),
    // Un trait de longueur nulle aux bouts arrondis dessinerait un point.
    strokeOpacity: progress.value > 0.002 ? 1 : 0,
  }));

  return (
    <View style={{ width: size, height: size }} className="items-center justify-center">
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={trackColor} strokeWidth={stroke} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          fill="none"
          animatedProps={animatedProps}
        />
      </Svg>
      {children}
    </View>
  );
}
