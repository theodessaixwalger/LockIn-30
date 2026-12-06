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

/** Ombre des pastilles en className (sélecteur de date et d'heure des réglages), en style natif `boxShadow`. */
export const surface = {
  chip: { boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 2px 6px rgba(0, 0, 0, 0.5)' },
} satisfies Record<string, ViewStyle>;
