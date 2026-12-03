import React from "react";
import { StyleSheet, Text, View } from "react-native";
import type { SyncStatus } from "../types/models";
import { useAppTheme } from "../theme/ThemeContext";
import { radius, spacing, typography } from "../theme/theme";

const LABELS: Record<SyncStatus, string> = {
  synced: "Synced",
  pending: "Pending",
  conflict: "Conflict",
};

export function SyncStatusBadge({ status }: { status: SyncStatus }): React.JSX.Element {
  const { palette } = useAppTheme();
  const color =
    status === "synced" ? palette.success : status === "conflict" ? palette.danger : palette.warning;

  return (
    <View style={[styles.badge, { backgroundColor: `${color}22` }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.label, { color }]}>{LABELS[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    alignSelf: "flex-start",
    gap: 5,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  label: { ...typography.caption, fontWeight: "600" },
});
