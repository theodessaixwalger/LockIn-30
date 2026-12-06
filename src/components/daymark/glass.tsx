import { BlurView } from 'expo-blur';
import type { LucideIcon } from 'lucide-react-native';
import Check from 'lucide-react-native/icons/check';
import { useEffect, useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { dm, motion, radius, space, surfaces, type } from '@/theme/daymark';
import { haptic, usePressScale, useSelection } from './motion';

const fill = StyleSheet.absoluteFill;

/**
 * GlassSurface : verre graphite translucide, bord lumineux fin, reflet interne en haut.
 * Le flou (iOS) est réservé aux éléments flottants ; sans lui, la surface reste assez opaque pour être lisible.
 */
export function GlassSurface({
  blur = false,
  radius: r = radius.lg,
  style,
  children,
  ...props
}: ViewProps & { blur?: boolean; radius?: number; children?: ReactNode }) {
  const blurred = blur && Platform.OS === 'ios';
  // Élément flottant sans flou (Android, web) : presque opaque, sinon le contenu dessous se lit à travers.
  const tint = blurred ? 'rgba(17,19,26,0.55)' : blur ? 'rgba(19,21,28,0.97)' : 'rgba(19,21,28,0.8)';
  return (
    <View {...props} style={[{ borderRadius: r, borderCurve: 'continuous', boxShadow: surfaces.glass.boxShadow }, style]}>
      <View pointerEvents="none" style={[fill, { borderRadius: r, borderCurve: 'continuous', overflow: 'hidden' }]}>
        {blurred ? <BlurView tint="dark" intensity={36} style={fill} /> : null}
        <View style={[fill, { backgroundColor: tint }]} />
        <View style={[fill, styles.sheen, { borderRadius: r, borderCurve: 'continuous' }]} />
      </View>
      {children}
    </View>
  );
}

/** GlassButton : bouton rond (icône) ou pilule (texte) en verre. */
export function GlassButton({
  icon: Icon,
  label,
  accessibilityLabel,
  onPress,
  testID,
  style,
}: {
  icon?: LucideIcon;
  label?: string;
  accessibilityLabel?: string;
  onPress(): void;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const press = usePressScale(0.94);
  return (
    <Animated.View style={[press.style, style]}>
      <Pressable
        testID={testID}
        role="button"
        accessibilityLabel={accessibilityLabel ?? label}
        hitSlop={8}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        onPress={() => {
          haptic.tap();
          onPress();
        }}
      >
        <GlassSurface radius={radius.pill} style={label ? styles.pill : styles.round}>
          {Icon ? <Icon size={18} color={dm.text} strokeWidth={2} /> : null}
          {label ? <Text style={[type.button, { color: dm.text }]}>{label}</Text> : null}
        </GlassSurface>
      </Pressable>
    </Animated.View>
  );
}

/**
 * GlassBottomSheet : feuille de verre flottante qui monte du bas sur un voile sombre.
 * Se ferme en touchant le voile ou avec le bouton retour (Android).
 */
export function GlassBottomSheet({ visible, onClose, children }: { visible: boolean; onClose(): void; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(visible);
  const progress = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      progress.value = withTiming(1, { duration: 360, easing: motion.out });
    } else {
      progress.value = withTiming(0, { duration: 220, easing: motion.inOut }, (done) => {
        if (done) scheduleOnRN(setMounted, false);
      });
    }
  }, [visible, progress]);

  const veil = useAnimatedStyle(() => ({ opacity: progress.value }));
  const sheet = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - progress.value) * 480 }] }));

  return (
    <Modal visible={mounted} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
      {/* La feuille remonte au-dessus du clavier quand elle contient un champ. */}
      <KeyboardAvoidingView behavior="padding" style={styles.sheetRoot}>
        <Animated.View style={[fill, styles.veil, veil]}>
          <Pressable style={fill} onPress={onClose} accessibilityLabel="Fermer" role="button" />
        </Animated.View>
        <Animated.View style={[{ paddingHorizontal: space.xs, paddingBottom: Math.max(insets.bottom, space.sm) }, sheet]}>
          <GlassSurface blur radius={radius.xl + 6} style={styles.sheet}>
            <View style={styles.grabber} />
            {children}
          </GlassSurface>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

interface SelectionCardProps {
  title: string;
  description?: string;
  icon: LucideIcon;
  selected: boolean;
  onPress(): void;
  /** row : icône à gauche (listes) ; tile : icône en haut (grille). */
  layout?: 'row' | 'tile';
  /** Plusieurs choix possibles : case carrée et rôle checkbox. */
  multiple?: boolean;
  /** Information à droite du titre (heure suggérée). */
  meta?: string;
  /** Lumière propre à la carte : une valeur `backgroundImage` (dégradés). */
  tint?: string;
  /** Pastille posée sur le bord haut de la carte (meilleure offre, prix de lancement). */
  badge?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * GlassSelectionCard : surface graphite qui s'éclaircit à la sélection, bord teinté de violet, icône violette,
 * reflet interne, coche animée et halo discret. La forme de la coche dit la sélection, pas seulement la couleur.
 */
export function GlassSelectionCard({
  title,
  description,
  icon: Icon,
  selected,
  onPress,
  layout = 'row',
  multiple = false,
  meta,
  tint,
  badge,
  testID,
  style,
}: SelectionCardProps) {
  const progress = useSelection(selected);
  const press = usePressScale(0.975);

  const frame = useAnimatedStyle(() => ({
    borderColor: interpolateColor(progress.value, [0, 1], ['rgba(255,255,255,0.08)', 'rgba(151,133,255,0.62)']),
    backgroundColor: interpolateColor(progress.value, [0, 1], ['rgba(19,21,28,0.78)', 'rgba(37,40,51,0.88)']),
  }));
  const lit = useAnimatedStyle(() => ({ opacity: progress.value }));
  const unlit = useAnimatedStyle(() => ({ opacity: 1 - progress.value }));
  const iconBox = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], ['rgba(255,255,255,0.045)', 'rgba(151,133,255,0.16)']),
    borderColor: interpolateColor(progress.value, [0, 1], ['rgba(255,255,255,0.07)', 'rgba(151,133,255,0.4)']),
  }));
  const check = useAnimatedStyle(() => ({ opacity: progress.value, transform: [{ scale: 0.4 + 0.6 * progress.value }] }));

  const indicator = (
    <View style={[styles.indicator, multiple && styles.indicatorSquare]}>
      <Animated.View style={[styles.indicatorOn, multiple && styles.indicatorSquare, check]}>
        <Check size={13} color={dm.deep} strokeWidth={3.2} />
      </Animated.View>
    </View>
  );
  const icon = (
    <Animated.View style={[styles.iconBox, iconBox]}>
      <Animated.View style={[styles.iconLayer, unlit]}>
        <Icon size={20} color={dm.textSecondary} strokeWidth={1.8} />
      </Animated.View>
      <Animated.View style={[styles.iconLayer, lit]}>
        <Icon size={20} color={dm.violet} strokeWidth={1.9} />
      </Animated.View>
    </Animated.View>
  );
  const text = (
    <View style={styles.text}>
      <View style={styles.titleRow}>
        <Text style={[type.heading, styles.title]} maxFontSizeMultiplier={1.4}>
          {title}
        </Text>
        {meta ? (
          <Text style={[type.caption, styles.meta]} maxFontSizeMultiplier={1.4}>
            {meta}
          </Text>
        ) : null}
      </View>
      {description ? (
        <Text style={type.caption} maxFontSizeMultiplier={1.4}>
          {description}
        </Text>
      ) : null}
    </View>
  );

  return (
    <Animated.View style={[press.style, style]}>
      <Animated.View pointerEvents="none" style={[fill, styles.glow, lit]} />
      <Pressable
        testID={testID}
        role={multiple ? 'checkbox' : 'radio'}
        aria-checked={selected}
        accessibilityLabel={[badge, title, meta, description].filter(Boolean).join(', ')}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        onPress={() => {
          haptic.tap();
          onPress();
        }}
        style={{ flexGrow: 1 }}
      >
        <Animated.View style={[styles.card, layout === 'tile' ? styles.tile : styles.row, frame]}>
          <View pointerEvents="none" style={[fill, styles.sheen, styles.cardRadius]} />
          {tint ? <View pointerEvents="none" style={[fill, styles.cardRadius, { backgroundImage: tint }]} /> : null}
          <Animated.View pointerEvents="none" style={[fill, styles.cardRadius, styles.selectedSheen, lit]} />
          {layout === 'tile' ? (
            <>
              <View style={styles.tileTop}>
                {icon}
                {indicator}
              </View>
              {text}
            </>
          ) : (
            <>
              {icon}
              {text}
              {indicator}
            </>
          )}
        </Animated.View>
      </Pressable>
      {badge ? (
        <View pointerEvents="none" style={styles.badge}>
          <Text style={styles.badgeText} maxFontSizeMultiplier={1.2}>
            {badge}
          </Text>
        </View>
      ) : null}
    </Animated.View>
  );
}

const CARD_RADIUS = 20;

const styles = StyleSheet.create({
  sheen: {
    backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 55%)',
    borderWidth: 1,
    borderColor: dm.glassBorder,
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08)',
  },
  round: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  pill: { minHeight: 52, paddingHorizontal: space.xl, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.xs },
  sheetRoot: { flex: 1, justifyContent: 'flex-end' },
  veil: { backgroundColor: 'rgba(4,5,8,0.62)' },
  sheet: { paddingHorizontal: space.xl, paddingTop: space.sm, paddingBottom: space.xl, gap: space.md },
  grabber: { alignSelf: 'center', width: 36, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.18)' },
  glow: { borderRadius: CARD_RADIUS, borderCurve: 'continuous', boxShadow: '0 0 26px -6px rgba(151,133,255,0.55)' },
  card: {
    flexGrow: 1,
    borderRadius: CARD_RADIUS,
    borderCurve: 'continuous',
    borderWidth: 1,
    boxShadow: '0 14px 28px -18px rgba(0,0,0,0.9)',
  },
  cardRadius: { borderRadius: CARD_RADIUS - 1, borderCurve: 'continuous' },
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md - 2, paddingVertical: space.sm },
  tile: { minHeight: 132, gap: space.sm, padding: space.md - 2 },
  tileTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  selectedSheen: {
    backgroundImage: 'radial-gradient(circle at 0% 0%, rgba(151,133,255,0.2) 0%, rgba(151,133,255,0) 65%)',
    boxShadow: 'inset 0 1px 0 rgba(205,196,255,0.22)',
  },
  iconBox: { width: 40, height: 40, borderRadius: radius.sm, borderCurve: 'continuous', borderWidth: 1 },
  iconLayer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'baseline', gap: space.xs },
  title: { flexShrink: 1 },
  meta: { marginLeft: 'auto', color: dm.lavender, fontVariant: ['tabular-nums'] },
  indicator: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  indicatorSquare: { borderRadius: 7 },
  badge: {
    position: 'absolute',
    top: -10,
    right: space.md,
    paddingHorizontal: space.xs + 2,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundImage: surfaces.cta.backgroundImage,
    boxShadow: '0 6px 16px -6px rgba(151,133,255,0.8)',
  },
  badgeText: { ...type.eyebrow, fontSize: 9.5, lineHeight: 12, letterSpacing: 1.4, color: dm.deep },
  indicatorOn: {
    position: 'absolute',
    top: -1.5,
    left: -1.5,
    right: -1.5,
    bottom: -1.5,
    borderRadius: 11,
    backgroundColor: dm.violet,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 0 12px rgba(151,133,255,0.6)',
  },
});
