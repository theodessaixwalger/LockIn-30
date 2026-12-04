import type { LucideIcon } from 'lucide-react-native';
import { Card } from '@/components/atlas/panelui/card/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';

export function StatTile({ icon, value, label }: { icon: LucideIcon; value: string; label: string }) {
  return (
    <Card accessible accessibilityLabel={`${label} : ${value}`} className="flex-1 gap-1.5 border-white/10 bg-card/60 p-pad">
      <Icon as={icon} size={18} className="text-primary" />
      <Text className="pt-1 font-display text-2xl">{value}</Text>
      <Text className="text-xs text-muted-foreground">{label}</Text>
    </Card>
  );
}
