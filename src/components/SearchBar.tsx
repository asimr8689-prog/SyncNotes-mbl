import React from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { useAppTheme } from "../theme/ThemeContext";
import { radius, spacing } from "../theme/theme";

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export function SearchBar({ value, onChangeText, placeholder = "Search notes" }: Props): React.JSX.Element {
  const { palette } = useAppTheme();
  return (
    <View style={[styles.container, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={palette.textMuted}
        style={[styles.input, { color: palette.text }]}
        autoCapitalize="none"
        autoCorrect={false}
        accessibilityLabel={placeholder}
        clearButtonMode="while-editing"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  input: { height: 44, fontSize: 15 },
});
