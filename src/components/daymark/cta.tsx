import ArrowRight from 'lucide-react-native/icons/arrow-right';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { dm, radius, space, surfaces, type } from '@/theme/daymark';
import { haptic, usePressScale, useSelection } from './motion';

const DISABLED_TEXT = '#8E89A6';

/**
 * DaymarkCTA : large bouton violet électrique, texte graphite, flèche. Désactivé : gris violacé, sans animation au toucher.
 * Le passage à l'état actif est un fondu (dernier temps de l'écran final).
 */
export function DaymarkCTA({
  label,
  onPress,
  disabled = false,
  feedback = 'tap',
  testID,
}: {
  label: string;
  onPress(): void;
  disabled?: boolean;
  /** 'none' : l'écran donne lui-même le retour haptique (succès seulement une fois l'enregistrement fait). */
  feedback?: 'tap' | 'none';
  testID?: string;
}) {
  const enabled = useSelection(!disabled);
  const press = usePressScale(0.97);
  const lit = useAnimatedStyle(() => ({ opacity: enabled.value }));

  return (
    <Animated.View style={press.style}>
      <Pressable
        testID={testID}
        role="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        onPress={() => {
          if (feedback === 'tap') haptic.tap();
          onPress();
        }}
        style={styles.button}
      >
        <View style={[StyleSheet.absoluteFill, styles.face, surfaces.ctaDisabled]}>
          <Label text={label} color={DISABLED_TEXT} />
        </View>
        <Animated.View style={[StyleSheet.absoluteFill, styles.face, surfaces.cta, lit]}>
          <Label text={label} color={dm.deep} />
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

function Label({ text, color }: { text: string; color: string }) {
  return (
    <>
      <Text style={[type.button, { color }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
        {text}
      </Text>
      <ArrowRight size={18} color={color} strokeWidth={2.2} />
    </>
  );
}

const styles = StyleSheet.create({
  button: { height: 58 },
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
