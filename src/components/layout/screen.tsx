import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cn } from '@/lib/utils';
import { AmbientBackground } from './ambient-background';
import { TAB_BAR_HEIGHT } from './glass-tab-bar';

/** Écran d'onglet : fond d'ambiance, zone sûre en haut, place réservée sous la barre d'onglets flottante. */
export function Screen({ children, className }: { children: ReactNode; className?: string }) {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-background">
      <AmbientBackground />
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + TAB_BAR_HEIGHT + 32 }}
      >
        <View className={cn('gap-stack px-gutter', className)}>{children}</View>
      </ScrollView>
    </View>
  );
}
