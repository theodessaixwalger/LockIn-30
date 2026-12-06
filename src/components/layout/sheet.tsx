import { useRouter } from 'expo-router';
import X from 'lucide-react-native/icons/x';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DaymarkBackground } from '@/components/daymark/background';
import { GlassButton } from '@/components/daymark/glass';
import { dm, gutter, space, type } from '@/theme/daymark';

/** Écran modal (feuille sur iOS, plein écran sur Android) : titre, bouton Fermer, contenu qui défile au-dessus du clavier. */
export function Sheet({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <View style={styles.root}>
      <DaymarkBackground variant="journal" />
      <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'android' ? 'padding' : undefined}>
        <View style={[styles.header, { paddingTop: Platform.OS === 'ios' ? space.lg : insets.top + space.sm }]}>
          <View style={styles.titles}>
            <Text style={type.eyebrow}>DAYMARK</Text>
            <Text style={type.displayMedium} role="heading" maxFontSizeMultiplier={1.25}>
              {title}
            </Text>
            {subtitle ? <Text style={type.caption}>{subtitle}</Text> : null}
          </View>
          <GlassButton icon={X} accessibilityLabel="Fermer" onPress={close} testID="sheet-close" />
        </View>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xxl }]}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: dm.black },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md, paddingHorizontal: gutter, paddingBottom: space.sm },
  titles: { flex: 1, gap: space.xxs },
  content: { gap: space.xxl, paddingHorizontal: gutter, paddingTop: space.md },
});
