import { createTamagui } from "tamagui";
import { defaultConfig } from "@tamagui/config/v6";

export const colors = {
  primary: "#164D3C",
  primaryHover: "#123F31",
  primaryLight: "#E5F0E8",
  primaryLighter: "#F0F6F2",
  background: "#F6F7F2",
  cardBg: "#FFFFFF",
  text: "#172D25",
  textMuted: "#5A6C62",
  textSubtle: "#8B9E95",
  border: "#D7DFD8",
  borderLight: "#E9EFEA",
  error: "#A22C29",
  errorLight: "#FBEBEB",
  success: "#1F7A4C",
  successLight: "#E8F5EE",
  warning: "#C26D00",
  warningLight: "#FEF4E6",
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
