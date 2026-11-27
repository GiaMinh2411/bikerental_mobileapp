import { Platform } from "react-native";
import { createTamagui } from "tamagui";
import { defaultConfig } from "@tamagui/config/v6";

export const colors = {
  // Brand emerald tuned for WCAG AA (>= 4.5:1 with white text)
  primary: "#00843D",
  primaryHover: "#006B31",
  primaryDot: "#00A550", // Signature live/ready indicator dot
  primaryLight: "#E9F5EE",
  primaryLighter: "#F3FAF6",

  // Warm-tinted light neutral ramp (sunlit pavement & urban greenery world)
  background: "#F7F7F5",
  cardBg: "#FFFFFF",
  surfaceRaised: "#F1F0EC",
  surfaceSunken: "#EAE8E1",

  // Three strict text roles
  text: "#181816",
  textMuted: "#52524C",
  textSubtle: "#73736B",

  // Quiet hairline borders (6-10% opacity)
  border: "rgba(24, 24, 22, 0.10)",
  borderLight: "rgba(24, 24, 22, 0.06)",

  // Toned semantic colors
  error: "#DC2626",
  errorLight: "#FEF2F2",
  success: "#15803D",
  successLight: "#E9F5EE",
  warning: "#B45309",
  warningLight: "#FEF3C7",

  white: "#FFFFFF",
  black: "#181816",
};

export const radii = {
  tag: 6,
  control: 8,
  card: 14,
  panel: 16,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  section: 48,
};

export const fonts = {
  sans: Platform.select({
    web: '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    default: undefined,
  }),
  mono: Platform.select({
    web: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    default: undefined,
  }),
};

export const config = createTamagui({
  ...defaultConfig,
  themes: {
    ...defaultConfig.themes,
    light: {
      ...defaultConfig.themes.light,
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
