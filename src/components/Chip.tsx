import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { useAppTheme } from "../theme/ThemeContext";
import { radius, spacing, typography } from "../theme/theme";

interface Props {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  color?: string;
}

/** Shared pill-shaped chip for folders, tags and filter options. */
export function Chip({ label, selected = false, onPress, color }: Props): React.JSX.Element {
  const { palette } = useAppTheme();
  const accent = color ?? palette.accent;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? accent : palette.surfaceAlt,
          borderColor: selected ? accent : palette.border,
        },
      ]}
    >
      <Text style={[styles.label, { color: selected ? "#FFFFFF" : palette.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  label: { ...typography.caption, fontWeight: "600" },
});
