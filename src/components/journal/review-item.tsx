import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Badge } from '@/components/atlas/panelui/badge/badge';
import { Text } from '@/components/ui/text';
import { MOOD_LABELS } from '@/constants';
import { surface } from '@/lib/theme';
import type { Review } from '@/types';
import { formatLongDate } from '@/utils/dates';

/** Un bilan passé, lisible d'un coup d'œil ; le toucher l'ouvre pour le relire ou le modifier. */
export function ReviewItem({ review, today }: { review: Review; today: string }) {
  const router = useRouter();
  const date = formatLongDate(review.review_date, today);
  return (
    <Pressable
      testID={`review-${review.review_date}`}
      role="button"
      accessibilityLabel={`Bilan du ${date}`}
      onPress={() => router.push(`/review/${review.review_date}`)}
      style={surface.card}
      className="gap-tight rounded-2xl border border-border bg-card p-pad active:bg-secondary"
    >
      <View className="flex-row items-center justify-between gap-stack">
        <Text className="flex-1 font-semibold">{date}</Text>
        {review.mood ? (
          <Badge variant="secondary" size="sm" className="rounded-full px-2">
            {MOOD_LABELS[review.mood]}
          </Badge>
        ) : null}
      </View>
      {review.accomplishment ? (
        <Text className="text-sm leading-5" numberOfLines={3}>
          {review.accomplishment}
        </Text>
      ) : null}
      {review.improvement ? (
        <Text className="text-sm leading-5 text-muted-foreground" numberOfLines={2}>
          Demain : {review.improvement}
        </Text>
      ) : null}
    </Pressable>
  );
}
