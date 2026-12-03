import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import type { NoteColor } from "../types/models";
import { noteColorSwatches } from "../theme/theme";
import { useAppTheme } from "../theme/ThemeContext";
import { spacing } from "../theme/theme";

const COLORS = Object.keys(noteColorSwatches) as NoteColor[];

interface Props {
  value: NoteColor;
  onChange: (color: NoteColor) => void;
}

export function ColorSwatchPicker({ value, onChange }: Props): React.JSX.Element {
  const { palette } = useAppTheme();
  return (
    <View style={styles.row}>
      {COLORS.map((color) => {
        const selected = color === value;
        return (
          <Pressable
            key={color}
            accessibilityRole="button"
            accessibilityLabel={`${color} color`}
            onPress={() => onChange(color)}
            style={[
              styles.swatch,
              {
                backgroundColor: noteColorSwatches[color],
                borderColor: selected ? palette.text : "transparent",
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  swatch: { width: 32, height: 32, borderRadius: 16, borderWidth: 2 },
});
