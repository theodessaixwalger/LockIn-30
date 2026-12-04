import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, View } from 'react-native';
import { Glass } from '@/components/ui/glass';
import { Text } from '@/components/ui/text';
import { colors } from '@/lib/theme';
import { cn } from '@/lib/utils';

/** Hauteur de la barre hors zone sûre : les écrans d'onglet la réservent en bas de leur défilement. */
export const TAB_BAR_HEIGHT = 68;

/** Barre d'onglets flottante en verre, lisible au-dessus du contenu qui défile dessous. */
export function GlassTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  return (
    <View
      pointerEvents="box-none"
      className="absolute bottom-0 left-0 right-0 px-gutter"
      style={{ paddingBottom: Math.max(insets.bottom, 12) }}
    >
      <Glass intensity={60} className="rounded-full">
        <View role="tablist" className="flex-row p-1.5" style={{ height: TAB_BAR_HEIGHT }}>
          {state.routes.map((route, index) => {
            const focused = index === state.index;
            const { options } = descriptors[route.key];
            const label = options.title ?? route.name;
            const onPress = () => {
              const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) navigateToTab(route.key);
            };
            return (
              <Pressable
                key={route.key}
                role="tab"
                aria-selected={focused}
                accessibilityLabel={label}
                testID={`tab-${route.name}`}
                onPress={onPress}
                className={cn('flex-1 items-center justify-center gap-0.5 rounded-full', focused && 'bg-primary/15')}
              >
                {options.tabBarIcon?.({ focused, color: focused ? colors.primary : colors['muted-foreground'], size: 22 })}
                <Text className={cn('text-[11px] font-medium', focused ? 'text-primary' : 'text-muted-foreground')}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
      </Glass>
    </View>
  );
}
