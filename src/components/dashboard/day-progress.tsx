import Check from 'lucide-react-native/icons/check';
import Circle from 'lucide-react-native/icons/circle';
import { View } from 'react-native';
import { Card } from '@/components/atlas/panelui/card/card';
import { Progress } from '@/components/atlas/panelui/progress/progress';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

function message(done: number, total: number) {
  if (done === total) return 'Tes priorités du jour sont faites. Bien joué.';
  if (done === 0) return 'Commence par la plus importante.';
  const left = total - done;
  return `Plus que ${left} priorité${left > 1 ? 's' : ''}, continue sur ta lancée.`;
}

/** Progression du jour, et la méthode 3 + 1 + 1 en un coup d'œil : priorités, une session de focus, un bilan. */
export function DayProgress({ done, total, focused, reviewed }: { done: number; total: number; focused: boolean; reviewed: boolean }) {
  const percent = Math.round((done / total) * 100);
  const steps = [
    { label: `${total} priorité${total > 1 ? 's' : ''}`, done: done === total },
    { label: '1 focus', done: focused },
    { label: '1 bilan', done: reviewed },
  ];
  return (
    <Card className="gap-stack border-white/10 bg-card/60 p-pad">
      <View className="flex-row items-baseline justify-between">
        <Text className="font-display text-3xl">
          {done}
          <Text className="font-display text-xl text-muted-foreground">
            {total > 1 ? ` / ${total} priorités faites` : ' / 1 priorité faite'}
          </Text>
        </Text>
        <Text className="font-display text-2xl text-primary">{percent} %</Text>
      </View>
      <Progress value={percent} accessibilityLabel="Progression du jour" className="h-2.5 bg-white/10" />
      <Text className="text-sm text-muted-foreground">{message(done, total)}</Text>
      <View
        testID="day-steps"
        accessible
        accessibilityLabel={`Ta journée : ${steps.map((step) => `${step.label}, ${step.done ? 'fait' : 'à faire'}`).join(' ; ')}`}
        className="flex-row gap-2"
      >
        {steps.map((step) => (
          <View
            key={step.label}
            className={cn(
              'flex-1 flex-row items-center justify-center gap-1.5 rounded-full py-2',
              step.done ? 'bg-primary/15' : 'bg-white/5',
            )}
          >
            <Icon as={step.done ? Check : Circle} size={14} className={step.done ? 'text-primary' : 'text-muted-foreground'} />
            <Text className={cn('text-xs font-semibold', step.done ? 'text-primary' : 'text-muted-foreground')}>{step.label}</Text>
          </View>
        ))}
      </View>
    </Card>
  );
}
