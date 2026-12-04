import { DarkTheme, type Theme } from 'expo-router/react-navigation';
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
    primary: colors.primary,
    text: colors.foreground,
  },
};
