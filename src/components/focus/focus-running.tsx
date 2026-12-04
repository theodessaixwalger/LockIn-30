import { useSQLiteContext } from 'expo-sqlite';
import Pause from 'lucide-react-native/icons/pause';
import Play from 'lucide-react-native/icons/play';
import Square from 'lucide-react-native/icons/square';
import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { Countdown } from '@/components/atlas/panelui/countdown/countdown';
import { Button } from '@/components/ui/button';
import { Glass } from '@/components/ui/glass';
import { Icon } from '@/components/ui/icon';
import { Ring } from '@/components/ui/ring';
import { Text } from '@/components/ui/text';
import { cancelSession, completeDueSession, pauseSession, resumeSession } from '@/database/repositories/sessions';
import { getTask } from '@/database/repositories/tasks';
import { useQuery } from '@/hooks/use-query';
import { endsAt, formatClock, remainingMs } from '@/services/focusService';
import type { FocusSession } from '@/types';

/** Session en cours : grand minuteur circulaire, pause / reprise, arrêt confirmé. */
export function FocusRunning({ session }: { session: FocusSession }) {
  const db = useSQLiteContext();
  const task = useQuery((d) => (session.task_id ? getTask(d, session.task_id) : null), [session.task_id]);
  const paused = session.paused_at != null;
  const [left, setLeft] = useState(() => remainingMs(session, Date.now()));
  // Pause ou reprise : la ligne change, le temps restant se recalcule depuis les horodatages.
  useEffect(() => setLeft(remainingMs(session, Date.now())), [session]);
  const minutesLeft = Math.ceil(left / 60_000);

  const stop = () =>
    Alert.alert('Arrêter la session ?', 'Une session arrêtée avant la fin ne compte pas dans ton temps de focus.', [
      { text: 'Continuer', style: 'cancel' },
      { text: 'Arrêter', style: 'destructive', onPress: () => cancelSession(db, session.id) },
    ]);

  return (
    <>
      {session.rescue_action ? (
        <Glass className="gap-1 p-pad">
          <Text className="text-xs font-semibold uppercase tracking-wider text-primary">Ta première action</Text>
          <Text>{session.rescue_action}</Text>
        </Glass>
      ) : null}

      <View className="items-center gap-stack py-stack">
        <Ring value={left / (session.duration_seconds * 1000)} size={280} stroke={12} linear duration={1000}>
          {paused ? (
            <Text className="font-display text-[64px] leading-[72px] text-muted-foreground">{formatClock(left)}</Text>
          ) : (
            <Countdown
              to={endsAt(session)}
              variant="inline"
              size="xl"
              units={['minutes', 'seconds']}
              onTick={(seconds) => setLeft(seconds * 1000)}
              onComplete={() => completeDueSession(db)}
              accessibilityLabel={`Temps restant : ${minutesLeft} minute${minutesLeft > 1 ? 's' : ''}`}
            />
          )}
          <Text className="text-sm text-muted-foreground">{paused ? 'En pause' : 'Reste concentré'}</Text>
        </Ring>
        {task ? (
          <Text className="text-center text-base text-muted-foreground" numberOfLines={2}>
            Sur : <Text className="font-semibold text-foreground">{task.title}</Text>
          </Text>
        ) : null}
      </View>

      <View className="flex-row gap-tight">
        <Button testID="focus-stop" size="lg" variant="secondary" className="flex-1 border border-white/10" onPress={stop}>
          <Icon as={Square} size={18} />
          <Text>Arrêter</Text>
        </Button>
        <Button
          testID="focus-toggle"
          size="lg"
          className="flex-1"
          onPress={() => (paused ? resumeSession(db, session) : pauseSession(db, session.id))}
        >
          <Icon as={paused ? Play : Pause} size={18} />
          <Text>{paused ? 'Reprendre' : 'Pause'}</Text>
        </Button>
      </View>
    </>
  );
}
