import type { NoteColor } from "../types/models";

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
};

export const typography = {
  title: { fontSize: 22, fontWeight: "700" as const },
  heading: { fontSize: 18, fontWeight: "600" as const },
  body: { fontSize: 15, fontWeight: "400" as const },
  caption: { fontSize: 12, fontWeight: "400" as const },
  button: { fontSize: 15, fontWeight: "600" as const },
};

export interface Palette {
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  accent: string;
  danger: string;
  success: string;
  warning: string;
}

export const lightPalette: Palette = {
  background: "#F5F6FA",
  surface: "#FFFFFF",
  surfaceAlt: "#ECEEF5",
  border: "#DFE2EC",
  text: "#1C1F2A",
  textMuted: "#6B7080",
  accent: "#4F6AF2",
  danger: "#E0536B",
  success: "#2FA66A",
  warning: "#D99A2B",
};

export const darkPalette: Palette = {
  background: "#12141C",
  surface: "#1B1E29",
  surfaceAlt: "#232736",
  border: "#2C3040",
  text: "#F1F2F6",
  textMuted: "#9196A8",
  accent: "#7C93FF",
  danger: "#F2798F",
  success: "#52C98A",
  warning: "#E8B250",
};

/** Swatch colors used for notes/folders, independent of light/dark mode. */
export const noteColorSwatches: Record<NoteColor, string> = {
  default: "#8E93A6",
  red: "#E05761",
  orange: "#E0924F",
  yellow: "#D9B544",
  green: "#4FAE74",
  teal: "#3FADA8",
  blue: "#4F7FE0",
  purple: "#9163D6",
};

export function getPalette(mode: "light" | "dark"): Palette {
  return mode === "dark" ? darkPalette : lightPalette;
}
