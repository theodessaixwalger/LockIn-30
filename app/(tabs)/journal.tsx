import { useRouter } from 'expo-router';
import BookOpen from 'lucide-react-native/icons/book-open';
import NotebookPen from 'lucide-react-native/icons/notebook-pen';
import { View } from 'react-native';
import { Badge } from '@/components/atlas/panelui/badge/badge';
import { Card } from '@/components/atlas/panelui/card/card';
import { EmptyState } from '@/components/atlas/panelui/empty-state/empty-state';
import { ReviewItem } from '@/components/journal/review-item';
import { Screen } from '@/components/layout/screen';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { MOOD_LABELS } from '@/constants';
import { listReviews } from '@/database/repositories/reviews';
import { useQuery } from '@/hooks/use-query';
import { useToday } from '@/hooks/use-today';
import { surface } from '@/lib/theme';
import { formatLongDate } from '@/utils/dates';

export default function Journal() {
  const router = useRouter();
  const today = useToday();
  // shortcut: liste complète dans un ScrollView ; passer à une FlatList au-delà de quelques centaines de bilans.
  const reviews = useQuery(listReviews, []);
  const todayReview = reviews.find((review) => review.review_date === today);
  const past = reviews.filter((review) => review.review_date !== today);

  return (
    <Screen>
      <View className="gap-1">
        <Text variant="h1">Journal</Text>
        <Text className="text-muted-foreground">Deux questions chaque soir, pour voir le chemin parcouru.</Text>
      </View>

      <Card testID="journal-today" className="gap-stack p-pad shadow-none" style={surface.card}>
        <View className="flex-row items-center justify-between gap-stack">
          <View className="flex-1 gap-0.5">
            <Text className="text-xs font-semibold uppercase tracking-[0.6px] text-brand">Aujourd’hui</Text>
            <Text className="font-semibold">{formatLongDate(today, today)}</Text>
          </View>
          <Badge variant={todayReview ? 'success' : 'outline'} size="sm" className="rounded-full px-2">
            {todayReview ? (todayReview.mood ? MOOD_LABELS[todayReview.mood] : 'Fait') : 'À faire'}
          </Badge>
        </View>
        {todayReview?.accomplishment ? (
          <Text className="text-sm leading-5" numberOfLines={3}>
            {todayReview.accomplishment}
          </Text>
        ) : null}
        <Button testID="journal-write" variant={todayReview ? 'secondary' : 'default'} onPress={() => router.push(`/review/${today}`)}>
          <Icon as={NotebookPen} size={18} />
          <Text>{todayReview ? 'Relire ou modifier' : 'Faire mon bilan'}</Text>
        </Button>
      </Card>

      <Text variant="h4" className="pt-tight">
        Bilans précédents
      </Text>
      {past.length ? (
        past.map((review) => <ReviewItem key={review.id} review={review} today={today} />)
      ) : (
        <EmptyState variant="card" size="sm" style={surface.card}>
          <EmptyState.Header>
            <EmptyState.Media variant="icon">
              <Icon as={BookOpen} size={16} className="text-brand" />
            </EmptyState.Media>
            <EmptyState.Title>Rien pour l’instant</EmptyState.Title>
            <EmptyState.Description>Tes bilans s’ajouteront ici, jour après jour.</EmptyState.Description>
          </EmptyState.Header>
        </EmptyState>
      )}
    </Screen>
  );
}
