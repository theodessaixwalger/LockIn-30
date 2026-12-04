import { DefaultTheme, type Theme } from 'expo-router/react-navigation';
import type { ViewStyle } from 'react-native';
import theme from '@/config/theme.json';

/** Tokens bruts, pour ce qui ne prend pas de className (navigation, SVG, sélecteurs natifs). L'app est uniquement en clair. */
export const colors = theme.colors.light;

export const navigationTheme: Theme = {
  ...DefaultTheme,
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
  /** Carte blanche : contact net, ombre longue et diffuse. */
  card: { boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04), 0 12px 32px -18px rgba(0, 0, 0, 0.18)' },
  /** Pastille blanche posée sur la page. */
  chip: { boxShadow: '0 1px 1px rgba(23, 26, 38, 0.06), 0 2px 5px rgba(23, 26, 38, 0.08)' },
  /** Champ gravé dans la page. */
  field: { boxShadow: 'inset 0 2px 3px rgba(23, 26, 38, 0.11), inset 0 -1px 0 #ffffff, 0 1px 0 #ffffff' },
  /** Pilule noire. */
  ink: {
    backgroundImage: 'linear-gradient(180deg, #2a2a2f, #0b0b0f)',
    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 10px 24px -10px rgba(0, 0, 0, 0.55)',
  },
  /** Le bouton bleu, réservé à l'action à retenir : lancer le focus. */
  accent: {
    backgroundImage: 'linear-gradient(180deg, #3a55ff, #1d33f5)',
    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 0 0 1px rgba(80, 120, 255, 0.6), 0 2px 12px rgba(60, 100, 255, 0.55)',
  },
  /** Bloc noir (minuteur, carte Focus). */
  block: {
    backgroundImage: 'linear-gradient(180deg, #1c1c20, #0b0b0f)',
    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 24px 48px -24px rgba(11, 11, 15, 0.6)',
  },
  /** Verre clair flottant. */
  glass: { boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.85), 0 8px 24px rgba(12, 12, 16, 0.1)' },
  /** Halo bleu autour de l'anneau du minuteur. */
  glow: { boxShadow: '0 0 0 1px rgba(120, 130, 255, 0.16), 0 0 34px rgba(79, 123, 255, 0.34)' },
} satisfies Record<string, ViewStyle>;
