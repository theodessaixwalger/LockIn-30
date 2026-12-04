import { BlurView } from 'expo-blur';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, type ViewProps } from 'react-native';
import { surface } from '@/lib/theme';
import { cn } from '@/lib/utils';

/**
 * Verre clair du thème Saas premium UI : flou natif sur iOS, voile presque opaque sur Android (où le flou coûte cher).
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
    <View className={cn('overflow-hidden rounded-3xl border border-black/5', className)} style={[surface.glass, style]} {...props}>
      {Platform.OS === 'ios' ? (
        <>
          <BlurView tint="systemThinMaterialLight" intensity={intensity} style={StyleSheet.absoluteFill} />
          <View style={StyleSheet.absoluteFill} className="bg-white/50" />
        </>
      ) : (
        <View style={StyleSheet.absoluteFill} className="bg-white/95" />
      )}
      {children}
    </View>
  );
}
