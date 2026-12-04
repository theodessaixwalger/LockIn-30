import { useRouter } from 'expo-router';
import Settings from 'lucide-react-native/icons/settings';
import { View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { formatLongDate, greeting } from '@/utils/dates';

export function TodayHeader({ name, today }: { name?: string; today: string }) {
  const router = useRouter();
  const hello = greeting();
  return (
    <View className="flex-row items-start gap-stack pb-tight">
      <View className="flex-1 gap-1">
        <Text variant="h2" testID="today-greeting">
          {name ? `${hello}, ${name}.` : `${hello}.`}
        </Text>
        <Text className="text-muted-foreground">{formatLongDate(today)}</Text>
      </View>
      <Button
        testID="open-settings"
        size="icon"
        variant="secondary"
        className="rounded-full border border-white/10"
        accessibilityLabel="Réglages"
        onPress={() => router.push('/settings')}
      >
        <Icon as={Settings} />
      </Button>
    </View>
  );
}
