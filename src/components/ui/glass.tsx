import { BlurView } from 'expo-blur';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, type ViewProps } from 'react-native';
import { cn } from '@/lib/utils';

/**
 * Panneau de verre : flou natif sur iOS, voile presque opaque sur Android (où le flou coûte cher).
 * Réservé aux éléments flottants et au panneau du focus, pas aux cartes ordinaires.
 */
export function Glass({ className, children, intensity = 40, ...props }: ViewProps & { className?: string; intensity?: number; children?: ReactNode }) {
  return (
    <View className={cn('overflow-hidden rounded-3xl border border-white/10', className)} {...props}>
      {Platform.OS === 'ios' ? (
        <BlurView tint="systemThinMaterialDark" intensity={intensity} style={StyleSheet.absoluteFill} />
      ) : (
        <View style={StyleSheet.absoluteFill} className="bg-popover/95" />
      )}
      {children}
    </View>
  );
}
