import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "../theme/ThemeContext";
import { spacing, typography } from "../theme/theme";

interface Props {
  icon?: string;
  title: string;
  message?: string;
}

export function EmptyState({ icon = "📝", title, message }: Props): React.JSX.Element {
  const { palette } = useAppTheme();
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={[styles.title, { color: palette.text }]}>{title}</Text>
      {message ? <Text style={[styles.message, { color: palette.textMuted }]}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl * 2,
  },
  icon: { fontSize: 40, marginBottom: spacing.md },
  title: { ...typography.heading, marginBottom: spacing.xs, textAlign: "center" },
  message: { ...typography.body, textAlign: "center" },
});
