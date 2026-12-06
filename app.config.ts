/// <reference types="node" />
import 'tsx/cjs';
import fs from 'node:fs';
import path from 'node:path';
import type { ExpoConfig } from 'expo/config';
import { appConfig as app } from './src/config/app';
import theme from './src/config/theme.json';

const icon = fs.existsSync(path.join(__dirname, 'assets/icon.png')) ? './assets/icon.png' : undefined;

// Clé publique RevenueCat de la plateforme construite : appl_ / goog_ (une clé Test Store test_ ne vend rien).
const REVENUECAT_KEYS = {
  ios: ['EXPO_PUBLIC_REVENUECAT_IOS_KEY', 'appl_'],
  android: ['EXPO_PUBLIC_REVENUECAT_ANDROID_KEY', 'goog_'],
} as const;

/** Ce qui ferait refuser l'app en boutique, ou l'empêcherait de vendre. Contrôlé pour un build EAS « production ». */
function productionProblems(): string[] {
  const problems: string[] = [];
  if (app.bundleId.startsWith('com.example.')) problems.push('bundleId : encore un exemple');
  if (!icon) problems.push('assets/icon.png : icône propre à cette app absente');
  if ([app.termsUrl, app.privacyUrl].some((url) => url.includes('example.com'))) {
    problems.push('termsUrl / privacyUrl (src/config/app.ts) : pages légales encore en exemple');
  }
  const platform = process.env.EAS_BUILD_PLATFORM;
  if (platform === 'ios' || platform === 'android') {
    const [name, prefix] = REVENUECAT_KEYS[platform];
    if (!process.env[name]?.startsWith(prefix)) problems.push(`${name} : clé publique RevenueCat ${prefix}… absente (variables EAS)`);
  }
  return problems;
}

export default (): ExpoConfig => {
  if (process.env.EAS_BUILD_PROFILE === 'production') {
    const problems = productionProblems();
    if (problems.length) throw new Error(`Build de production refusé :\n- ${problems.join('\n- ')}`);
  }
  return {
    name: app.name,
    slug: app.slug,
    scheme: app.scheme,
    version: app.version,
    orientation: 'portrait',
    // L'app n'a qu'un thème, sombre (variante .pl-dark du thème Saas premium UI).
    userInterfaceStyle: 'dark',
    backgroundColor: theme.colors.dark.background,
    ...(icon ? { icon } : {}),
    ios: {
      bundleIdentifier: app.bundleId,
      supportsTablet: false,
      // À revoir si l'app embarque un chiffrement autre que HTTPS.
      infoPlist: { ITSAppUsesNonExemptEncryption: false },
    },
    android: { package: app.bundleId },
    web: { bundler: 'metro', output: 'single' },
    owner: 'senkusama',
    extra: { eas: { projectId: 'ca533f7e-9dd6-482b-937d-3867864ea802' } },
    plugins: [
      'expo-router',
      'expo-status-bar',
      'expo-sqlite',
      '@react-native-community/datetimepicker',
      ['expo-splash-screen', { backgroundColor: theme.colors.dark.background }],
    ],
  };
};
