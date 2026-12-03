import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { useApp } from "../state/AppContext";
import { useAppTheme } from "../theme/ThemeContext";
import { radius, spacing, typography } from "../theme/theme";
import { EmptyState } from "../components/EmptyState";
import { formatFullTimestamp } from "../utils/dateUtils";

export function ConflictHistoryScreen(): React.JSX.Element {
  const { state } = useApp();
  const { palette } = useAppTheme();

  if (state.conflictRecords.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: palette.background }}>
        <EmptyState
          icon="✅"
          title="No conflicts yet"
          message="When a sync detects the same note changed in two places, the version that lost last-updated-wins will show up here, fully recoverable."
        />
      </View>
    );
  }

  return (
    <FlatList
      style={{ backgroundColor: palette.background }}
      contentContainerStyle={styles.list}
      data={state.conflictRecords}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Text style={[styles.title, { color: palette.text }]}>{item.losingVersion.title || "Untitled note"}</Text>
          <Text style={[styles.meta, { color: palette.textMuted }]}>
            {item.reason === "local-overwritten"
              ? "Your local edit was kept as a backup; the remote version synced."
              : "The remote version was kept as a backup; your local edit synced."}
          </Text>
          <Text style={[styles.meta, { color: palette.textMuted }]}>
            Resolved {formatFullTimestamp(item.createdAt)}
          </Text>
          <Text numberOfLines={3} style={[styles.preview, { color: palette.text }]}>
            {item.losingVersion.content}
          </Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg },
  card: { borderWidth: 1, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md },
  title: { ...typography.heading, marginBottom: spacing.xs },
  meta: { ...typography.caption, marginBottom: 2 },
  preview: { ...typography.body, marginTop: spacing.sm },
});
