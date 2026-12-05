import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Ring, TRACK } from '@/components/ui/ring';
import { surface } from '@/lib/theme';

const SIZE = 248;

/** Cadran du minuteur : anneau bleu lumineux posé sur le bloc en relief (démo « entraînement » du thème Saas premium UI). */
export function FocusDial({ value, linear = false, children }: { value: number; linear?: boolean; children: ReactNode }) {
  return (
    <View className="rounded-full" style={[{ width: SIZE, height: SIZE }, surface.glow]}>
      <Ring
        value={value}
        size={SIZE}
        stroke={12}
        color="#4f7bff"
        trackColor={TRACK}
        linear={linear}
        duration={linear ? 1000 : undefined}
      >
        {children}
      </Ring>
    </View>
  );
}
