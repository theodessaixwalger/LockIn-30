import type { TextStyle } from 'react-native';
import { Easing } from 'react-native-reanimated';
import theme from '@/config/theme.json';

/**
 * Design system DAYMARK : graphite profond, verre liquide, chrome, violet électrique (Style.md, parties 3 et 4).
 * Valeurs brutes, pour les styles natifs, le SVG et Reanimated. Pas de vert comme accent.
 */
export const dm = {
  black: '#08090D',
  graphite: '#13151C',
  deep: '#0D0F14',
  elevated: '#20232D',
  surface: '#252833',

  violet: '#9785FF',
  lavender: '#B9ABFF',
  purple: '#7665DB',
  blue: '#777CFF',

  text: '#F3F1F8',
  textSecondary: '#B4B1C0',
  textMuted: '#777986',
  /** Gris lavande des éléments secondaires (sélecteur horizontal). */
  textLavender: '#9A95B5',
  /** Erreurs : rose doux, lisible sur graphite. */
  danger: '#FF9DB0',

  glassBorder: 'rgba(255,255,255,0.10)',
  glassSoft: 'rgba(255,255,255,0.045)',
  glassElevated: 'rgba(255,255,255,0.075)',
  violetGlow: 'rgba(151,133,255,0.22)',
  blueGlow: 'rgba(119,124,255,0.12)',
} as const;

const f = theme.fonts;

/** Hiérarchie typographique (Geist, déjà embarquée). */
export const type = {
  displayLarge: { fontFamily: f.semibold, fontSize: 40, lineHeight: 44, letterSpacing: -1.6, color: dm.text },
  displayMedium: { fontFamily: f.semibold, fontSize: 29, lineHeight: 34, letterSpacing: -0.9, color: dm.text },
  heading: { fontFamily: f.semibold, fontSize: 16, lineHeight: 21, letterSpacing: -0.2, color: dm.text },
  body: { fontFamily: f.sans, fontSize: 15, lineHeight: 22, letterSpacing: -0.1, color: dm.textSecondary },
  caption: { fontFamily: f.sans, fontSize: 13, lineHeight: 18, color: dm.textSecondary },
  eyebrow: {
    fontFamily: f.medium,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 2.2,
    textTransform: 'uppercase',
    color: dm.lavender,
  },
  numeral: { fontFamily: f.semibold, fontSize: 84, lineHeight: 92, letterSpacing: -4, color: dm.text, fontVariant: ['tabular-nums'] },
  button: { fontFamily: f.semibold, fontSize: 16, lineHeight: 20, letterSpacing: -0.2 },
} satisfies Record<string, TextStyle>;

export const space = { xxs: 4, xs: 8, sm: 12, md: 16, lg: 20, xl: 24, xxl: 32, xxxl: 44 } as const;
/** Marge horizontale de tous les écrans. */
export const gutter = space.xl;
export const radius = { sm: 12, md: 18, lg: 22, xl: 28, pill: 999 } as const;

/** Durées (ms) et courbes partagées (Style.md §15). */
export const motion = {
  micro: 150,
  small: 220,
  reveal: 380,
  major: 750,
  /** Écart entre deux éléments d'une apparition échelonnée. */
  stagger: 70,
  out: Easing.bezier(0.22, 1, 0.36, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  /** Ressort des interactions : se pose sans rebond exagéré. */
  press: { duration: 260, dampingRatio: 0.8 },
  settle: { duration: 420, dampingRatio: 1 },
} as const;

/** Dégradés et ombres en styles natifs (New Architecture). */
export const surfaces = {
  cta: {
    backgroundImage: 'linear-gradient(180deg, #ABA0FF 0%, #9785FF 55%, #8573F2 100%)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45), 0 12px 32px -12px rgba(151,133,255,0.75)',
  },
  ctaDisabled: { backgroundColor: '#2C2A3B', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)' },
  glass: {
    backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.02) 100%)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.09), 0 18px 36px -18px rgba(0,0,0,0.9)',
  },
} as const;
