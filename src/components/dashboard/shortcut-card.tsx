import type { LucideIcon } from 'lucide-react-native';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';

/** Raccourci de l'accueil : icône, titre, texte, et un statut facultatif à côté du titre. */
export function ShortcutCard({
  icon,
  title,
  text,
  aside,
  onPress,
  testID,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  aside?: ReactNode;
  onPress(): void;
  testID?: string;
}) {
  return (
    <Pressable
      testID={testID}
      role="button"
      accessibilityLabel={`${title}. ${text}`}
      onPress={onPress}
      className="min-h-16 flex-row items-center gap-stack rounded-2xl border border-white/10 bg-card/60 p-pad active:bg-accent"
    >
      <View className="h-11 w-11 items-center justify-center rounded-xl bg-primary/15">
        <Icon as={icon} className="text-primary" />
      </View>
      <View className="flex-1 gap-0.5">
        <View className="flex-row flex-wrap items-center gap-2">
          <Text className="font-semibold">{title}</Text>
          {aside}
        </View>
        <Text className="text-sm text-muted-foreground">{text}</Text>
      </View>
      <Icon as={ChevronRight} size={18} className="text-muted-foreground" />
    </Pressable>
  );
}
