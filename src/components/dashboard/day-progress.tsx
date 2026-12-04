import { View } from 'react-native';
import { Card } from '@/components/atlas/panelui/card/card';
import { Progress } from '@/components/atlas/panelui/progress/progress';
import { Text } from '@/components/ui/text';

function message(done: number, total: number) {
  if (done === total) return 'Tes priorités du jour sont faites. Bien joué.';
  if (done === 0) return 'Commence par la plus importante.';
  const left = total - done;
  return `Plus que ${left} priorité${left > 1 ? 's' : ''}, continue sur ta lancée.`;
}

export function DayProgress({ done, total }: { done: number; total: number }) {
  const percent = Math.round((done / total) * 100);
  return (
    <Card className="gap-stack border-white/10 bg-card/60 p-pad">
      <View className="flex-row items-end justify-between">
        <View className="gap-1">
          <Text className="text-sm text-muted-foreground">Progression du jour</Text>
          <Text className="font-display text-3xl">
            {done}
            <Text className="font-display text-xl text-muted-foreground"> / {total} priorités</Text>
          </Text>
        </View>
        <Text className="font-display text-2xl text-primary">{percent} %</Text>
      </View>
      <Progress
        value={percent}
        accessibilityLabel="Progression du jour"
        className="h-2.5 bg-white/10"
      />
      <Text className="text-sm text-muted-foreground">{message(done, total)}</Text>
    </Card>
  );
}
