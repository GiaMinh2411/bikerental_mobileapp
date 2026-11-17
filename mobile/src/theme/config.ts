import { createTamagui } from "tamagui";
import { defaultConfig } from "@tamagui/config/v6";
<<<<<<< HEAD

export const colors = {
  primary: "#00A550", // Mioto signature vibrant emerald green
  primaryHover: "#008E44",
  primaryLight: "#E8F7EE",
  primaryLighter: "#F2FBF6",
  background: "#F8FAF9",
  cardBg: "#FFFFFF",
  text: "#1A202C",
  textMuted: "#4A5568",
  textSubtle: "#94A3B8",
  border: "#E2E8F0",
  borderLight: "#F1F5F9",
  error: "#E53E3E",
  errorLight: "#FFF5F5",
  success: "#00A550",
  successLight: "#E8F7EE",
  warning: "#DD6B20",
  warningLight: "#FEEBC8",
  white: "#FFFFFF",
  black: "#000000",
};

export const config = createTamagui({
  ...defaultConfig,
=======
export const colors = {
  forest: "#164D3C",
  mint: "#E5F0E8",
  ground: "#F3F5EF",
  ink: "#172D25",
  muted: "#5A6C62",
  line: "#D7DFD8",
  white: "#FFFFFF",
  error: "#A22C29",
} as const;
export const metrics = {
  screen: 20,
  section: 24,
  card: 16,
  control: 48,
  radius: 14,
  maxWidth: 1120,
  formWidth: 680,
} as const;
export const typography = {
  hero: 34,
  title: 28,
  section: 22,
  card: 19,
  body: 16,
  label: 14,
  meta: 13,
} as const;
export const config = createTamagui({
  ...defaultConfig,
  tokens: {
    ...defaultConfig.tokens,
    color: {
      ...defaultConfig.tokens.color,
      forest: colors.forest,
      mint: colors.mint,
      ink: colors.ink,
    },
    space: {
      ...defaultConfig.tokens.space,
      screen: metrics.screen,
      card: metrics.card,
      section: metrics.section,
    },
    radius: {
      ...defaultConfig.tokens.radius,
      card: metrics.radius,
      control: 12,
    },
  },
  settings: {
    ...defaultConfig.settings,
    onlyAllowShorthands: false,
    allowedStyleValues: "somewhat-strict",
  },
>>>>>>> cc446db9c13ac552e16f20ddb00a054914ac4ff0
  themes: {
    ...defaultConfig.themes,
    light: {
      ...defaultConfig.themes.light,
<<<<<<< HEAD
      background: colors.background,
      color: colors.text,
      borderColor: colors.border,
      primary: colors.primary,
    },
  },
});

export type Conf = typeof config;

declare module "tamagui" {
  interface TamaguiCustomConfig extends Conf {}
}

export default config;
=======
      background: colors.ground,
      color: colors.ink,
      accentBackground: colors.forest,
      accentColor: colors.white,
    },
  },
  media: {
    sm: { maxWidth: 639 },
    md: { minWidth: 640 },
    lg: { minWidth: 1024 },
  },
});
type Conf = typeof config;
declare module "tamagui" {
  interface TamaguiCustomConfig extends Conf {}
}
>>>>>>> cc446db9c13ac552e16f20ddb00a054914ac4ff0
