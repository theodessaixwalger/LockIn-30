import Check from 'lucide-react-native/icons/check';
import Circle from 'lucide-react-native/icons/circle';
import { View } from 'react-native';
import { Card } from '@/components/atlas/panelui/card/card';
import { Icon } from '@/components/ui/icon';
import { Ring } from '@/components/ui/ring';
import { Text } from '@/components/ui/text';
import { surface } from '@/lib/theme';
import { cn } from '@/lib/utils';

function message(done: number, total: number) {
  if (done === total) return 'Tes priorités du jour sont faites. Bien joué.';
  if (done === 0) return 'Commence par la plus importante.';
  const left = total - done;
  return `Plus que ${left} priorité${left > 1 ? 's' : ''}, continue sur ta lancée.`;
}

/** Progression du jour (anneau de la démo « habitudes »), et la méthode 3 + 1 + 1 : priorités, une session de focus, un bilan. */
export function DayProgress({ done, total, focused, reviewed }: { done: number; total: number; focused: boolean; reviewed: boolean }) {
  const percent = Math.round((done / total) * 100);
  const steps = [
    { label: `${total} priorité${total > 1 ? 's' : ''}`, done: done === total },
    { label: '1 focus', done: focused },
    { label: '1 bilan', done: reviewed },
  ];
  return (
    <Card className="gap-stack p-pad shadow-none" style={surface.card}>
      <View className="flex-row items-center gap-stack">
        <View accessible role="progressbar" accessibilityLabel="Progression du jour" accessibilityValue={{ min: 0, max: 100, now: percent }}>
          <Ring value={done / total} size={80} stroke={8}>
            <Text className="text-lg font-bold tabular-nums tracking-[-0.6px]">{percent} %</Text>
          </Ring>
        </View>
        <View className="flex-1 gap-1">
          <Text className="text-[28px] font-bold leading-8 tracking-[-1px]">
            {done}
            <Text className="text-base font-medium text-muted-foreground">
              {total > 1 ? ` / ${total} priorités faites` : ' / 1 priorité faite'}
            </Text>
          </Text>
          <Text className="text-sm text-muted-foreground">{message(done, total)}</Text>
        </View>
      </View>
      <View
        testID="day-steps"
        accessible
        accessibilityLabel={`Ta journée : ${steps.map((step) => `${step.label}, ${step.done ? 'fait' : 'à faire'}`).join(' ; ')}`}
        className="flex-row gap-2"
      >
        {steps.map((step) => (
          <View
            key={step.label}
            className={cn('flex-1 flex-row items-center justify-center gap-1.5 rounded-full py-2', step.done ? 'bg-accent' : 'bg-secondary')}
          >
            <Icon as={step.done ? Check : Circle} size={14} className={step.done ? 'text-brand' : 'text-muted-foreground'} />
            <Text className={cn('text-xs font-semibold', step.done ? 'text-brand' : 'text-muted-foreground')}>{step.label}</Text>
          </View>
        ))}
      </View>
    </Card>
  );
}
