import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { GlassSurface } from '@/components/daymark/glass';
import { haptic } from '@/components/daymark/motion';
import { useActiveFocus } from '@/hooks/use-active-focus';
import { dm, gutter, motion, radius, type } from '@/theme/daymark';

/** Hauteur de la barre hors zone sûre : les écrans d'onglet la réservent en bas de leur défilement. */
export const TAB_BAR_HEIGHT = 66;
const PAD = 6;

/**
 * Floating Glass Tab Bar : verre graphite flouté, bord clair discret, coins arrondis. L'onglet actif a son icône et son
 * libellé violets, sur une surface éclairée qui glisse d'un onglet à l'autre. Masquée pendant une session Focus, quand
 * son écran est affiché : la session occupe tout l'écran.
 */
export function GlassTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { session, rescue } = useActiveFocus();
  const hidden = state.routes[state.index].name === 'focus' && !!session && !rescue;
  const [width, setWidth] = useState(0);
  const index = useSharedValue(state.index);
  const shown = useSharedValue(hidden ? 0 : 1);

  useEffect(() => {
    index.value = withSpring(state.index, motion.press);
  }, [state.index, index]);
  useEffect(() => {
    shown.value = withTiming(hidden ? 0 : 1, { duration: motion.small + 60, easing: motion.out });
  }, [hidden, shown]);

  const segment = (width - 2 * PAD) / state.routes.length;
  const indicator = useAnimatedStyle(() => ({ width: segment, transform: [{ translateX: index.value * segment }] }));
  const bar = useAnimatedStyle(() => ({ opacity: shown.value, transform: [{ translateY: (1 - shown.value) * 28 }] }));

  return (
    <Animated.View
      pointerEvents={hidden ? 'none' : 'box-none'}
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}
      style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) }, bar]}
    >
      <GlassSurface blur radius={radius.pill}>
        <View role="tablist" style={styles.row} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
          {width ? <Animated.View pointerEvents="none" style={[styles.indicator, indicator]} /> : null}
          {state.routes.map((route, i) => {
            const focused = i === state.index;
            const { options } = descriptors[route.key];
            const label = options.title ?? route.name;
            const color = focused ? dm.violet : dm.textMuted;
            const onPress = () => {
              const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) {
                haptic.select();
                navigateToTab(route.key);
              }
            };
            return (
              <Pressable
                key={route.key}
                role="tab"
                aria-selected={focused}
                accessibilityLabel={label}
                testID={`tab-${route.name}`}
                onPress={onPress}
                style={styles.tab}
              >
                {options.tabBarIcon?.({ focused, color, size: 21 })}
                <Text style={[styles.label, { color: focused ? dm.lavender : dm.textMuted }]} maxFontSizeMultiplier={1.2} numberOfLines={1}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </GlassSurface>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: gutter },
  row: { flexDirection: 'row', height: TAB_BAR_HEIGHT, padding: PAD },
  indicator: {
    position: 'absolute',
    top: PAD,
    bottom: PAD,
    left: PAD,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(151,133,255,0.32)',
    backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(151,133,255,0.3) 0%, rgba(151,133,255,0.08) 70%)',
    boxShadow: 'inset 0 1px 0 rgba(205,196,255,0.22), 0 0 20px -6px rgba(151,133,255,0.55)',
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  label: { ...type.caption, fontFamily: type.heading.fontFamily, fontSize: 11, lineHeight: 14 },
});
