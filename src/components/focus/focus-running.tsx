import { useSQLiteContext } from 'expo-sqlite';
import Pause from 'lucide-react-native/icons/pause';
import Play from 'lucide-react-native/icons/play';
import Square from 'lucide-react-native/icons/square';
import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { Countdown } from '@/components/atlas/panelui/countdown/countdown';
import { FocusDial } from '@/components/focus/focus-dial';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { StatusDot } from '@/components/ui/status-dot';
import { Text } from '@/components/ui/text';
import { cancelSession, completeDueSession, pauseSession, resumeSession } from '@/database/repositories/sessions';
import { getTask } from '@/database/repositories/tasks';
import { useQuery } from '@/hooks/use-query';
import { surface } from '@/lib/theme';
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
      <View className="items-center gap-stack rounded-[32px] px-gutter py-section" style={surface.block}>
        {session.rescue_action ? (
          <View className="gap-1 self-stretch rounded-2xl bg-white/[0.06] p-pad">
            <Text className="text-xs font-semibold uppercase tracking-[0.6px] text-[#8ec5ff]">Ta première action</Text>
            <Text className="text-white">{session.rescue_action}</Text>
          </View>
        ) : null}
        <FocusDial value={left / (session.duration_seconds * 1000)} linear>
          {paused ? (
            <Text className="text-[64px] font-bold leading-[72px] tracking-[-2.5px] tabular-nums text-white/50">{formatClock(left)}</Text>
          ) : (
            <Countdown
              to={endsAt(session)}
              variant="inline"
              size="xl"
              inverse
              units={['minutes', 'seconds']}
              onTick={(seconds) => setLeft(seconds * 1000)}
              onComplete={() => completeDueSession(db)}
              accessibilityLabel={`Temps restant : ${minutesLeft} minute${minutesLeft > 1 ? 's' : ''}`}
            />
          )}
          <View className="flex-row items-center gap-2">
            <StatusDot color={paused ? '#f59e0b' : '#22c55e'} live={!paused} />
            <Text className="text-sm text-white/60">{paused ? 'En pause' : 'Reste concentré'}</Text>
          </View>
        </FocusDial>
        {task ? (
          <Text className="text-center text-white/60" numberOfLines={2}>
            Sur : <Text className="font-semibold text-white">{task.title}</Text>
          </Text>
        ) : null}
      </View>

      <View className="flex-row gap-tight">
        <Button testID="focus-stop" size="lg" variant="secondary" className="flex-1" onPress={stop}>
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
