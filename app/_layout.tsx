import '../global.css';
import { PortalHost } from '@rn-primitives/portal';
import { useFonts } from 'expo-font';
import { Stack, type Href } from 'expo-router';
import { ThemeProvider } from 'expo-router/react-navigation';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DaymarkBackground } from '@/components/daymark/background';
import { fontAssets } from '@/config/fonts';
import { DATABASE_NAME } from '@/database/database';
import { migrate } from '@/database/migrations';
import { getProfile } from '@/database/repositories/profile';
import { completeDueSession } from '@/database/repositories/sessions';
import { DEV_UNLOCK, SubscriptionProvider, useSubscription } from '@/features/premium/subscription';
import { useQuery } from '@/hooks/use-query';
import { navigationTheme } from '@/lib/theme';
import { dm } from '@/theme/daymark';

export { ErrorBoundary } from 'expo-router';

void SplashScreen.preventAutoHideAsync();

/** Base illisible : l'écran d'erreur d'Expo Router s'affiche à la place du splash. */
function onDatabaseError(error: Error): never {
  void SplashScreen.hideAsync();
  throw error;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrate} onError={onDatabaseError}>
        <SubscriptionProvider>
          <Navigation />
        </SubscriptionProvider>
      </SQLiteProvider>
    </SafeAreaProvider>
  );
}

/**
 * Onboarding au premier lancement, puis le paywall tant que l'entitlement Premium n'est pas actif (RevenueCat), puis
 * l'app. Chaque écran n'existe que si sa garde passe : un achat, une restauration ou une expiration redirigent seuls.
 */
function Navigation() {
  const db = useSQLiteContext();
  const [fontsLoaded, fontsError] = useFonts(fontAssets);
  const onboarded = useQuery((d) => getProfile(d)?.onboarding_completed === 1, []);
  const { state: access } = useSubscription();
  const premium = access.isPremium || DEV_UNLOCK;
  const ready = fontsLoaded || !!fontsError;

  // Une session arrivée à échéance pendant que l'app était fermée ou en arrière-plan est enregistrée au retour.
  useEffect(() => {
    completeDueSession(db);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') completeDueSession(db);
    });
    return () => subscription.remove();
  }, [db]);

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;
  // Destination explicite : sinon Expo Router renvoie vers la première route du dossier app/.
  const landing: Href = !onboarded ? '/onboarding' : premium ? '/' : '/paywall';
  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style="light" />
      {onboarded && !premium && access.status === 'loading' ? (
        // Droits pas encore lus : le fond DAYMARK, sans aperçu du dashboard ni du paywall.
        <View style={styles.checking}>
          <DaymarkBackground variant="today" />
        </View>
      ) : (
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Protected guard={!onboarded} redirectTo={landing}>
            <Stack.Screen name="onboarding" />
          </Stack.Protected>
          {/* Aucun accès gratuit : sans entitlement actif, le paywall est le seul écran. */}
          <Stack.Protected guard={onboarded && !premium} redirectTo={landing}>
            <Stack.Screen name="paywall" />
          </Stack.Protected>
          <Stack.Protected guard={onboarded && premium} redirectTo={landing}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="settings" options={{ presentation: 'modal' }} />
            <Stack.Screen name="offers" options={{ presentation: 'fullScreenModal' }} />
            {/* Écrans de travail en plein écran, poussés sur la journée. */}
            <Stack.Screen name="task/[id]" />
            <Stack.Screen name="rescue" />
            <Stack.Screen name="review/[date]" />
          </Stack.Protected>
        </Stack>
      )}
      <PortalHost />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  checking: { flex: 1, backgroundColor: dm.black },
});
