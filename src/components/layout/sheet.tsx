import { useRouter } from 'expo-router';
import X from 'lucide-react-native/icons/x';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { AmbientBackground } from './ambient-background';

/** Écran modal (feuille sur iOS, plein écran sur Android) : titre, bouton Fermer, contenu qui défile au-dessus du clavier. */
export function Sheet({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <View className="flex-1 bg-background">
      <AmbientBackground />
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'android' ? 'padding' : undefined}>
        <View
          className="flex-row items-center gap-stack px-gutter pb-tight"
          style={{ paddingTop: Platform.OS === 'ios' ? 16 : insets.top + 8 }}
        >
          <View className="flex-1 gap-0.5">
            <Text variant="h4">{title}</Text>
            {subtitle ? <Text className="text-sm text-muted-foreground">{subtitle}</Text> : null}
          </View>
          <Button testID="sheet-close" size="icon" variant="secondary" className="rounded-full" accessibilityLabel="Fermer" onPress={close}>
            <Icon as={X} size={20} />
          </Button>
        </View>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        >
          <View className="gap-section px-gutter pt-stack">{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
