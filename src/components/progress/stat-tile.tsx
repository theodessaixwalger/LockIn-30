import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import { Card } from '@/components/atlas/panelui/card/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { surface } from '@/lib/theme';

export function StatTile({ icon, value, label }: { icon: LucideIcon; value: string; label: string }) {
  return (
    <Card accessible accessibilityLabel={`${label} : ${value}`} className="flex-1 gap-1.5 p-pad shadow-none" style={surface.card}>
      <View className="h-9 w-9 items-center justify-center rounded-md bg-accent">
        <Icon as={icon} size={18} className="text-brand" />
      </View>
      <Text className="pt-1.5 text-2xl font-bold tabular-nums tracking-[-0.8px]">{value}</Text>
      <Text className="text-xs text-muted-foreground">{label}</Text>
    </Card>
  );
}
