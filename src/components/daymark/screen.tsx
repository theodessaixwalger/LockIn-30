import { useIsFocused } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import { useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB_BAR_HEIGHT } from '@/components/layout/glass-tab-bar';
import { dm, gutter, motion, space, type } from '@/theme/daymark';
import { DaymarkBackground, type BackgroundVariant } from './background';
import { KeyboardActionContext, type KeyboardAction } from './field';
import { GlassButton } from './glass';
import { ClocksRunning } from './illustrations/orbit';

/**
 * Pied d'écran fixe : message éventuel, puis le CTA, au-dessus de la zone de sécurité du bas.
 * `fade` : au-dessus d'un contenu qui défile, celui-ci s'efface sous le pied plutôt que d'être coupé net.
 */
export function Footer({
  notice,
  error,
  fade = false,
  children,
}: {
  notice?: ReactNode;
  error?: string | null;
  fade?: boolean;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, space.md) + space.xs }]}>
      {fade ? <View pointerEvents="none" style={styles.fade} /> : null}
      {notice}
      {error ? (
        <Animated.Text
          entering={FadeIn.duration(motion.small)}
          exiting={FadeOut.duration(motion.micro)}
          style={styles.error}
          role="alert"
          accessibilityLiveRegion="polite"
        >
          {error}
        </Animated.Text>
      ) : null}
      {children}
    </View>
  );
}

/** En-tête des écrans poussés : retour, « DAYMARK / SECTION », action éventuelle à droite. */
export function ScreenHeader({
  section,
  onBack,
  backIcon = ChevronLeft,
  backLabel = 'Retour',
  right,
}: {
  section: string;
  onBack?: () => void;
  backIcon?: LucideIcon;
  backLabel?: string;
  right?: ReactNode;
}) {
  return (
    <View style={styles.header}>
      <View style={styles.side}>{onBack ? <GlassButton icon={backIcon} accessibilityLabel={backLabel} onPress={onBack} testID="screen-back" /> : null}</View>
      <Text style={styles.trail} accessibilityRole="header" maxFontSizeMultiplier={1.3} numberOfLines={1}>
        <Text style={styles.brand}>DAYMARK</Text>
        {'  /  '}
        {section}
      </Text>
      <View style={[styles.side, styles.right]}>{right}</View>
    </View>
  );
}

/**
 * Écran poussé (priorité, bilan, Rescue) : fond, en-tête, contenu qui défile, pied fixe.
 * Clavier : sur iOS, le défilement s'écarte du clavier et amène le champ actif en vue, et la barre du clavier reprend
 * l'action principale (`keyboardAction`) ; sur Android (bord à bord), l'écran se réduit au-dessus du clavier.
 */
export function DaymarkScreen({
  variant,
  header,
  footer,
  error,
  notice,
  keyboardAction,
  scrollRef,
  contentStyle,
  testID,
  children,
}: {
  variant: BackgroundVariant;
  header: ReactNode;
  footer?: ReactNode;
  error?: string | null;
  notice?: ReactNode;
  keyboardAction?: KeyboardAction;
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
  contentStyle?: StyleProp<ViewStyle>;
  testID?: string;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const [box, setBox] = useState({ view: 0, content: 0 });
  return (
    <View style={styles.root} testID={testID}>
      <DaymarkBackground variant={variant} />
      <KeyboardActionContext.Provider value={keyboardAction ?? null}>
        <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'android' ? 'padding' : undefined}>
          <View style={{ paddingTop: insets.top }}>{header}</View>
          <ScrollView
            ref={scrollRef}
            automaticallyAdjustKeyboardInsets
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'none'}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.content, !footer && { paddingBottom: insets.bottom + space.xxl }, contentStyle]}
            onLayout={(e) => {
              const view = e.nativeEvent.layout.height;
              setBox((b) => ({ ...b, view }));
            }}
            onContentSizeChange={(_, content) => setBox((b) => ({ ...b, content }))}
          >
            {children}
          </ScrollView>
          {footer ? (
            <Footer error={error} notice={notice} fade={box.content > box.view + 1}>
              {footer}
            </Footer>
          ) : null}
        </KeyboardAvoidingView>
      </KeyboardActionContext.Provider>
    </View>
  );
}

/**
 * Écran d'onglet : zone sûre en haut, place réservée sous la barre d'onglets flottante. Le fond est celui des onglets.
 * Les illustrations s'arrêtent tant que l'onglet n'est pas affiché.
 */
export function TabScreen({ children, testID, scrollRef }: { children: ReactNode; testID?: string; scrollRef?: Ref<ComponentRef<typeof ScrollView>> }) {
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  return (
    <ClocksRunning.Provider value={focused}>
      <ScrollView
        ref={scrollRef}
        testID={testID}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.tabContent, { paddingTop: insets.top + space.md, paddingBottom: insets.bottom + TAB_BAR_HEIGHT + space.xxxl }]}
      >
        {children}
      </ScrollView>
    </ClocksRunning.Provider>
  );
}

/** Titre de section : libellé en capitales, valeur ou action à droite. */
export function SectionTitle({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} role="heading" maxFontSizeMultiplier={1.3}>
        {title}
      </Text>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: gutter, paddingTop: space.lg, paddingBottom: space.xxl, gap: space.xl },
  tabContent: { paddingHorizontal: gutter, gap: space.xl },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: gutter - space.xs, paddingVertical: space.xs, minHeight: 56 },
  side: { width: 48, alignItems: 'flex-start' },
  right: { alignItems: 'flex-end' },
  trail: { flex: 1, textAlign: 'center', ...type.eyebrow, fontSize: 10.5, color: dm.textMuted },
  brand: { color: dm.text },
  footer: { paddingHorizontal: gutter, paddingTop: space.sm, gap: space.sm },
  fade: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: -32,
    bottom: 0,
    // Opaque dès le bord de la zone qui défile (32 points), quelle que soit la hauteur du pied.
    backgroundImage: 'linear-gradient(180deg, rgba(8,9,13,0) 0px, rgba(8,9,13,0.78) 32px, rgba(8,9,13,0.78) 100%)',
  },
  error: { ...type.caption, color: dm.danger, textAlign: 'center' },
  section: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  sectionTitle: { ...type.heading, fontSize: 18, lineHeight: 23 },
});
