import Crown from 'lucide-react-native/icons/crown';
import ExternalLink from 'lucide-react-native/icons/external-link';
import RefreshCw from 'lucide-react-native/icons/refresh-cw';
import { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Field } from '@/components/atlas/panelui/field/field';
import { GlassButton, GlassSurface } from '@/components/daymark/glass';
import { haptic } from '@/components/daymark/motion';
import { subscriptionSummary } from '@/services/premiumService';
import { dm, radius, space, type } from '@/theme/daymark';
import { useSubscription } from './subscription';

/** Section Abonnement des réglages : statut réel (RevenueCat), restauration, gestion dans le store. */
export function SubscriptionSection() {
  const { state, restore, manage } = useSubscription();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  const { title, detail } = subscriptionSummary(state);
  // Un Lifetime n'a rien à résilier ni à renouveler.
  const canManage = !state.isLifetime && (Platform.OS === 'ios' || !!state.managementURL);

  const restoreNow = async () => {
    if (busy) return;
    setBusy(true);
    const result = await restore();
    setBusy(false);
    if (result.ok) {
      haptic.success();
      setMessage({ text: 'Achats restaurés : ton accès est à jour.', error: false });
    } else if (result.error) {
      haptic.warn();
      setMessage({ text: result.error, error: true });
    }
  };

  const manageNow = () =>
    manage().catch(() => setMessage({ text: 'Impossible d’ouvrir la gestion de ton abonnement. Passe par ton store.', error: true }));

  return (
    <Field>
      <Field.Label>Abonnement</Field.Label>
      <GlassSurface style={styles.status} testID="settings-subscription">
        <Crown size={20} color={dm.violet} strokeWidth={1.8} />
        <View style={styles.statusText}>
          <Text style={type.heading}>{title}</Text>
          <Text style={type.caption}>{detail}</Text>
        </View>
      </GlassSurface>
      <View style={styles.actions}>
        <GlassButton
          testID="settings-restore"
          icon={RefreshCw}
          label={busy ? 'Restauration…' : 'Restaurer les achats'}
          onPress={() => void restoreNow()}
        />
        {canManage ? <GlassButton testID="settings-manage" icon={ExternalLink} label="Gérer l’abonnement" onPress={() => void manageNow()} /> : null}
      </View>
      {message ? (
        <Text style={[type.caption, message.error && styles.error]} role="alert">
          {message.text}
        </Text>
      ) : null}
    </Field>
  );
}

const styles = StyleSheet.create({
  status: { flexDirection: 'row', gap: space.md, padding: space.md, borderRadius: radius.lg },
  statusText: { flex: 1, gap: space.xxs },
  actions: { gap: space.sm },
  error: { color: dm.danger },
});
