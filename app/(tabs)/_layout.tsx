import { usePathname } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import BookOpen from 'lucide-react-native/icons/book-open';
import ChartColumn from 'lucide-react-native/icons/chart-column';
import House from 'lucide-react-native/icons/house';
import Timer from 'lucide-react-native/icons/timer';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { DaymarkBackground, type BackgroundVariant } from '@/components/daymark/background';
import { GlassTabBar } from '@/components/layout/glass-tab-bar';
import { dm } from '@/theme/daymark';

const VARIANTS: Record<string, BackgroundVariant> = { '/': 'today', '/progress': 'progress', '/focus': 'focus', '/journal': 'journal' };

/**
 * Onglets sur un seul fond DAYMARK : les écrans sont transparents et les lumières glissent d'une ambiance à l'autre
 * quand on change d'onglet. Un écran poussé par-dessus garde l'ambiance du dernier onglet.
 */
export default function TabsLayout() {
  const pathname = usePathname();
  const [variant, setVariant] = useState<BackgroundVariant>(VARIANTS[pathname] ?? 'today');
  useEffect(() => {
    const next = VARIANTS[pathname];
    if (next) setVariant(next);
  }, [pathname]);

  return (
    <View style={{ flex: 1, backgroundColor: dm.black }}>
      <DaymarkBackground variant={variant} />
      <Tabs
        tabBar={(props) => <GlassTabBar {...props} />}
        screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: 'transparent' }, animation: 'fade' }}
      >
        <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: ({ color, size }) => <House color={color} size={size} /> }} />
        <Tabs.Screen
          name="progress"
          options={{ title: 'Progress', tabBarIcon: ({ color, size }) => <ChartColumn color={color} size={size} /> }}
        />
        <Tabs.Screen name="focus" options={{ title: 'Focus', tabBarIcon: ({ color, size }) => <Timer color={color} size={size} /> }} />
        <Tabs.Screen
          name="journal"
          options={{ title: 'Journal', tabBarIcon: ({ color, size }) => <BookOpen color={color} size={size} /> }}
        />
      </Tabs>
    </View>
  );
}
