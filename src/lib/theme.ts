import { DarkTheme, type Theme } from 'expo-router/react-navigation';
import type { ViewStyle } from 'react-native';
import theme from '@/config/theme.json';

/** Tokens bruts, pour ce qui ne prend pas de className (navigation, SVG, sélecteurs natifs). L'app est uniquement en sombre. */
export const colors = theme.colors.dark;

export const navigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    background: colors.background,
    border: colors.border,
    card: colors.card,
    notification: colors.destructive,
    primary: colors.brand,
    text: colors.foreground,
  },
};

/**
 * Ombres et dégradés du thème Saas premium UI (registre atlas), en styles natifs `boxShadow` et `backgroundImage`
 * (New Architecture). Là où ils ne sont pas pris en charge (ombres avant Android 9), la surface reste unie.
 */
export const surface = {
  /** Carte sombre : arête claire en haut, ombre noire en dessous. */
  card: { boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 12px 26px -12px rgba(0, 0, 0, 1)' },
  /** Pastille grise posée sur la page. */
  chip: { boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 2px 6px rgba(0, 0, 0, 0.5)' },
  /** Champ gravé dans la page. */
  field: { boxShadow: 'inset 0 2px 3px rgba(0, 0, 0, 0.45), 0 1px 0 rgba(255, 255, 255, 0.05)' },
  /** Pilule blanche (action principale, onglet actif). */
  pill: {
    backgroundImage: 'linear-gradient(180deg, #ffffff, #e4e4e9)',
    boxShadow: 'inset 0 1px 0 #ffffff, 0 10px 24px -12px rgba(0, 0, 0, 0.6)',
  },
  /** Le bouton bleu, réservé à l'action à retenir : lancer le focus. */
  accent: {
    backgroundImage: 'linear-gradient(180deg, #3a55ff, #1d33f5)',
    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 0 1px rgba(80, 120, 255, 0.6), 0 2px 12px rgba(60, 100, 255, 0.55)',
  },
  /** Bloc en relief (minuteur, carte Focus) : « raised » et « dark-item » du thème. */
  block: {
    backgroundImage: 'linear-gradient(180deg, #1c1c20, #141417)',
    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.13), 0 0 0 1px rgba(255, 255, 255, 0.09), 0 12px 26px -12px #000000',
  },
  /** Verre sombre flottant. */
  glass: { boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.13), 0 8px 24px rgba(0, 0, 0, 0.5)' },
  /** Halo bleu autour de l'anneau du minuteur. */
  glow: { boxShadow: '0 0 0 1px rgba(120, 130, 255, 0.16), 0 0 34px rgba(79, 123, 255, 0.34)' },
} satisfies Record<string, ViewStyle>;
