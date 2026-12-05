import { BlurView } from 'expo-blur';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, type ViewProps } from 'react-native';
import { surface } from '@/lib/theme';
import { cn } from '@/lib/utils';

/**
 * Verre sombre du thème Saas premium UI : flou natif sur iOS, voile opaque ailleurs (sans flou, le texte blanc passerait au travers).
 * Réservé aux éléments flottants, pas aux cartes ordinaires.
 */
export function Glass({
  className,
  children,
  intensity = 40,
  style,
  ...props
}: ViewProps & { className?: string; intensity?: number; children?: ReactNode }) {
  return (
    <View className={cn('overflow-hidden rounded-3xl border border-white/10', className)} style={[surface.glass, style]} {...props}>
      {Platform.OS === 'ios' ? (
        <>
          <BlurView tint="systemThinMaterialDark" intensity={intensity} style={StyleSheet.absoluteFill} />
          <View style={StyleSheet.absoluteFill} className="bg-black/30" />
        </>
      ) : (
        <View style={StyleSheet.absoluteFill} className="bg-card" />
      )}
      {children}
    </View>
  );
}
