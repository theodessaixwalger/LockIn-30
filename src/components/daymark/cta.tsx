import type { LucideIcon } from 'lucide-react-native';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle } from 'react-native-reanimated';
import { dm, motion, radius, space, surfaces, type } from '@/theme/daymark';
import { CheckReveal } from './check';
import { haptic, usePressScale, useSelection } from './motion';

const DISABLED_TEXT = '#8E89A6';

export type CTAState = 'idle' | 'loading' | 'success';

/**
 * DaymarkCTA : large bouton violet électrique, texte graphite, icône (flèche par défaut). Désactivé : gris violacé, sans
 * animation au toucher. `state` : pendant un enregistrement, un indicateur remplace l'icône ; une fois fait, une coche
 * se trace. Le bouton ne répond plus tant qu'il n'est pas revenu au repos.
 */
export function DaymarkCTA({
  label,
  onPress,
  disabled = false,
  feedback = 'tap',
  state = 'idle',
  icon = ArrowRight,
  compact = false,
  testID,
}: {
  label: string;
  onPress(): void;
  disabled?: boolean;
  /** 'none' : l'écran donne lui-même le retour haptique (succès seulement une fois l'enregistrement fait). */
  feedback?: 'tap' | 'none';
  state?: CTAState;
  /** null : sans icône. */
  icon?: LucideIcon | null;
  /** Dans une carte : plus bas. */
  compact?: boolean;
  testID?: string;
}) {
  const enabled = useSelection(!disabled);
  const press = usePressScale(0.97);
  const lit = useAnimatedStyle(() => ({ opacity: enabled.value }));
  const busy = state !== 'idle';

  return (
    <Animated.View style={press.style}>
      <Pressable
        testID={testID}
        role="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled, busy: state === 'loading' }}
        disabled={disabled || busy}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        onPress={() => {
          if (feedback === 'tap') haptic.tap();
          onPress();
        }}
        style={compact ? styles.compact : styles.button}
      >
        <View style={[StyleSheet.absoluteFill, styles.face, surfaces.ctaDisabled]}>
          <Label text={label} color={DISABLED_TEXT} icon={icon} state="idle" />
        </View>
        <Animated.View style={[StyleSheet.absoluteFill, styles.face, surfaces.cta, lit]}>
          <Label text={label} color={dm.deep} icon={icon} state={state} />
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

function Label({ text, color, icon: Icon, state }: { text: string; color: string; icon: LucideIcon | null; state: CTAState }) {
  return (
    <>
      <Text style={[type.button, { color }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
        {text}
      </Text>
      {state === 'loading' ? (
        <Animated.View entering={FadeIn.duration(motion.micro)}>
          <ActivityIndicator size="small" color={color} />
        </Animated.View>
      ) : state === 'success' ? (
        <CheckReveal visible size={20} color={color} strokeWidth={2.8} />
      ) : Icon ? (
        <Icon size={18} color={color} strokeWidth={2.2} />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  button: { height: 58 },
  compact: { height: 48 },
  face: {
    borderRadius: radius.md + 2,
    borderCurve: 'continuous',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs + 2,
    paddingHorizontal: space.xl,
  },
});
