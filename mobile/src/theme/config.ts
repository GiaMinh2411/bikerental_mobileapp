import { createTamagui } from "tamagui";
import { defaultConfig } from "@tamagui/config/v6";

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
