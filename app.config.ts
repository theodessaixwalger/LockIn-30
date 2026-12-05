/// <reference types="node" />
import 'tsx/cjs';
import fs from 'node:fs';
import path from 'node:path';
import type { ExpoConfig } from 'expo/config';
import { appConfig as app } from './src/config/app';
import theme from './src/config/theme.json';

const icon = fs.existsSync(path.join(__dirname, 'assets/icon.png')) ? './assets/icon.png' : undefined;

/** Ce qui ferait refuser l'app en boutique. Contrôlé pour un build EAS « production ». */
function productionProblems(): string[] {
  const problems: string[] = [];
  if (app.bundleId.startsWith('com.example.')) problems.push('bundleId : encore un exemple');
  if (!icon) problems.push('assets/icon.png : icône propre à cette app absente');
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
    plugins: [
      'expo-router',
      'expo-status-bar',
      'expo-sqlite',
      '@react-native-community/datetimepicker',
      ['expo-splash-screen', { backgroundColor: theme.colors.dark.background }],
    ],
  };
};
