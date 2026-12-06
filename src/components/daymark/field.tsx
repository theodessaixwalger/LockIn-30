import ChevronDown from 'lucide-react-native/icons/chevron-down';
import { createContext, useContext, useId, useRef, useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import {
  InputAccessoryView,
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';
import { dm, radius, space, type } from '@/theme/daymark';
import { useSelection } from './motion';

/** Action principale de l'écran, reprise dans la barre du clavier (iOS) : l'enregistrement reste toujours accessible. */
export interface KeyboardAction {
  label: string;
  onPress(): void;
  disabled?: boolean;
}
export const KeyboardActionContext = createContext<KeyboardAction | null>(null);

type InputProps = Pick<
  TextInputProps,
  'placeholder' | 'autoFocus' | 'returnKeyType' | 'onSubmitEditing' | 'keyboardType' | 'autoCapitalize' | 'submitBehavior' | 'onBlur'
>;

/**
 * Champ DAYMARK : libellé en capitales, compteur, graphite profond, contour violet électrique et halo au focus, message
 * d'erreur. Multiligne : une grande zone d'écriture qui grandit avec le texte. Sur iOS, une barre au-dessus du clavier
 * permet de le fermer (et d'enregistrer, si l'écran le propose). `children` : une introduction (question, consigne)
 * entre le libellé et la zone d'écriture ; `accessibilityLabel` remplace alors le libellé pour le lecteur d'écran.
 */
export function DaymarkField({
  label,
  value,
  onChangeText,
  maxLength,
  multiline = false,
  minHeight = 120,
  error,
  description,
  inputRef,
  testID,
  onBlur,
  accessibilityLabel,
  children,
  ...input
}: InputProps & {
  label: string;
  value: string;
  onChangeText(text: string): void;
  maxLength?: number;
  multiline?: boolean;
  minHeight?: number;
  error?: string;
  description?: string;
  inputRef?: Ref<ComponentRef<typeof TextInput>>;
  testID?: string;
  accessibilityLabel?: string;
  children?: ReactNode;
}) {
  const [focused, setFocused] = useState(false);
  const local = useRef<ComponentRef<typeof TextInput>>(null);
  const accessory = `field${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const progress = useSelection(focused);
  const rest = error ? 'rgba(255,157,176,0.55)' : 'rgba(255,255,255,0.08)';
  const frame = useAnimatedStyle(() => ({
    borderColor: interpolateColor(progress.value, [0, 1], [rest, error ? dm.danger : 'rgba(151,133,255,0.85)']),
  }));
  const glow = useAnimatedStyle(() => ({ opacity: progress.value }));

  return (
    <View style={styles.root}>
      <View style={styles.labelRow}>
        <Text style={styles.label} maxFontSizeMultiplier={1.3}>
          {label}
        </Text>
        {maxLength ? (
          <Text style={[styles.counter, value.length >= maxLength && { color: dm.lavender }]} accessibilityLabel={`${value.length} caractères sur ${maxLength}`}>
            {value.length} / {maxLength}
          </Text>
        ) : null}
      </View>
      {children}
      {/* Toute la zone d'écriture ouvre le clavier, pas seulement la première ligne. */}
      <Pressable onPress={() => local.current?.focus()} accessible={false}>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.glow, glow]} />
        <Animated.View style={[styles.box, multiline && { minHeight }, frame]}>
          <TextInput
            {...input}
            ref={(node) => {
              local.current = node;
              if (typeof inputRef === 'function') inputRef(node);
              else if (inputRef) inputRef.current = node;
            }}
            testID={testID}
            value={value}
            onChangeText={onChangeText}
            maxLength={maxLength}
            multiline={multiline}
            scrollEnabled={!multiline}
            textAlignVertical={multiline ? 'top' : 'center'}
            accessibilityLabel={accessibilityLabel ?? label}
            accessibilityHint={error ?? description}
            placeholderTextColor={dm.textMuted}
            selectionColor={dm.violet}
            cursorColor={dm.violet}
            keyboardAppearance="dark"
            inputAccessoryViewID={Platform.OS === 'ios' ? accessory : undefined}
            onFocus={() => setFocused(true)}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            style={[styles.input, multiline && styles.multiline]}
            maxFontSizeMultiplier={1.5}
          />
        </Animated.View>
      </Pressable>
      {error ? (
        <Text style={styles.error} role="alert" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : description ? (
        <Text style={styles.description}>{description}</Text>
      ) : null}
      {Platform.OS === 'ios' ? <KeyboardBar nativeID={accessory} /> : null}
    </View>
  );
}

function KeyboardBar({ nativeID }: { nativeID: string }) {
  const action = useContext(KeyboardActionContext);
  return (
    <InputAccessoryView nativeID={nativeID} backgroundColor="rgba(13,15,20,0.97)">
      <View style={styles.bar}>
        <Pressable role="button" accessibilityLabel="Fermer le clavier" hitSlop={8} onPress={Keyboard.dismiss} style={styles.barDone}>
          <ChevronDown size={18} color={dm.textSecondary} strokeWidth={2} />
          <Text style={styles.barText}>OK</Text>
        </Pressable>
        {action ? (
          <Pressable
            role="button"
            accessibilityLabel={action.label}
            accessibilityState={{ disabled: action.disabled }}
            disabled={action.disabled}
            onPress={() => {
              Keyboard.dismiss();
              action.onPress();
            }}
            style={[styles.barAction, action.disabled && styles.barActionOff]}
          >
            <Text style={[styles.barText, { color: action.disabled ? dm.textMuted : dm.deep }]} numberOfLines={1}>
              {action.label}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </InputAccessoryView>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.xs },
  labelRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: space.sm },
  label: { ...type.eyebrow, color: dm.textSecondary, fontSize: 11 },
  counter: { ...type.caption, fontSize: 12, color: dm.textMuted, fontVariant: ['tabular-nums'] },
  glow: { borderRadius: radius.md, borderCurve: 'continuous', boxShadow: '0 0 0 4px rgba(151,133,255,0.12), 0 0 24px -6px rgba(151,133,255,0.6)' },
  box: {
    borderRadius: radius.md,
    borderCurve: 'continuous',
    borderWidth: 1,
    backgroundColor: 'rgba(13,15,20,0.86)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.04)',
  },
  input: {
    ...type.body,
    fontSize: 16,
    color: dm.text,
    minHeight: 54,
    paddingHorizontal: space.md,
    paddingVertical: Platform.OS === 'ios' ? space.md : space.sm,
  },
  multiline: { flexGrow: 1, fontSize: 16.5, lineHeight: 24, paddingTop: space.md, paddingBottom: space.md },
  error: { ...type.caption, color: dm.danger },
  description: { ...type.caption, color: dm.textMuted },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.12)',
  },
  barDone: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 36, paddingHorizontal: space.xs },
  barText: { ...type.caption, fontFamily: type.heading.fontFamily, fontSize: 14, color: dm.textSecondary },
  barAction: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    backgroundColor: dm.violet,
    flexShrink: 1,
  },
  barActionOff: { backgroundColor: dm.elevated },
});
