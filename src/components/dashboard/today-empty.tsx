import { useRouter } from 'expo-router';
import Plus from 'lucide-react-native/icons/plus';
import Target from 'lucide-react-native/icons/target';
import { EmptyState } from '@/components/atlas/panelui/empty-state/empty-state';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { surface } from '@/lib/theme';
import { formatTime } from '@/utils/dates';

export function TodayEmpty({ planningTime }: { planningTime?: string | null }) {
  const router = useRouter();
  return (
    <EmptyState testID="today-empty" variant="card" style={surface.card}>
      <EmptyState.Header>
        <EmptyState.Media variant="icon">
          <Icon as={Target} size={18} className="text-brand" />
        </EmptyState.Media>
        <EmptyState.Title className="text-[22px] leading-[26px] tracking-[-0.7px]">Fais en sorte qu’aujourd’hui compte.</EmptyState.Title>
        <EmptyState.Description>
          Ta journée en 3 + 1 + 1 : jusqu’à trois priorités, une session de focus, un bilan le soir.
        </EmptyState.Description>
      </EmptyState.Header>
      <EmptyState.Content>
        <Button testID="create-first-task" size="lg" className="self-stretch px-4" onPress={() => router.push('/task/new')}>
          <Icon as={Plus} />
          <Text className="text-base">Créer ma première priorité</Text>
        </Button>
        {planningTime ? <Text className="text-xs text-muted-foreground">Ton moment de planification : {formatTime(planningTime)}</Text> : null}
      </EmptyState.Content>
    </EmptyState>
  );
}
