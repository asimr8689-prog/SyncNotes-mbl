import React, { createContext, useContext, useMemo } from "react";
import { useColorScheme } from "react-native";
import { getPalette, type Palette } from "./theme";
import { useApp } from "../state/AppContext";

interface ThemeContextValue {
  palette: Palette;
  mode: "light" | "dark";
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const systemScheme = useColorScheme();
  const { state } = useApp();

  const mode: "light" | "dark" = useMemo(() => {
    if (state.settings.theme === "system") return systemScheme === "dark" ? "dark" : "light";
    return state.settings.theme;
  }, [state.settings.theme, systemScheme]);

  const value = useMemo(() => ({ palette: getPalette(mode), mode }), [mode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useAppTheme must be used within a ThemeProvider");
  return ctx;
}
