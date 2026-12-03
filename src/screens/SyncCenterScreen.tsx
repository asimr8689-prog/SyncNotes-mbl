import React from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";
import { useApp } from "../state/AppContext";
import { useAppTheme } from "../theme/ThemeContext";
import { radius, spacing, typography } from "../theme/theme";
import { formatFullTimestamp } from "../utils/dateUtils";

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function SyncCenterScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const { state, runSync } = useApp();
  const { palette } = useAppTheme();
  const { sync } = state;

  return (
    <ScrollView
      style={{ backgroundColor: palette.background }}
      contentContainerStyle={styles.container}
    >
      <Text style={[styles.title, { color: palette.text }]}>Sync Center</Text>
      <Text style={[styles.subtitle, { color: palette.textMuted }]}>
        SyncNotes works fully offline. This screen simulates pushing your changes to the cloud and
        pulling anything new, including resolving conflicts automatically.
      </Text>

      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <Row label="Status" value={sync.isSyncing ? "Syncing..." : "Idle"} palette={palette} />
        <Row
          label="Last sync"
          value={sync.lastSyncAt ? formatFullTimestamp(sync.lastSyncAt) : "Never"}
          palette={palette}
        />
        <Row label="Pending changes" value={String(sync.pendingCount)} palette={palette} />
      </View>

      <Pressable
        accessibilityRole="button"
        disabled={sync.isSyncing}
        onPress={() => runSync()}
        style={[
          styles.syncButton,
          { backgroundColor: palette.accent, opacity: sync.isSyncing ? 0.6 : 1 },
        ]}
      >
        {sync.isSyncing ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.syncButtonText}>Sync now</Text>
        )}
      </Pressable>

      {sync.lastResult ? (
        <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Text style={[styles.cardHeading, { color: palette.text }]}>Last sync result</Text>
          <Row label="Pushed" value={String(sync.lastResult.pushed)} palette={palette} />
          <Row label="Pulled" value={String(sync.lastResult.pulled)} palette={palette} />
          <Row
            label="Conflicts resolved"
            value={String(sync.lastResult.conflictsResolved)}
            palette={palette}
          />
          {sync.lastResult.errors.length > 0 ? (
            <Row label="Errors" value={String(sync.lastResult.errors.length)} palette={palette} danger />
          ) : null}
        </View>
      ) : null}

      <Pressable
        accessibilityRole="button"
        onPress={() => navigation.navigate("ConflictHistory")}
        style={[styles.linkRow, { borderColor: palette.border }]}
      >
        <Text style={[styles.linkText, { color: palette.text }]}>Conflict history</Text>
        <Text style={[styles.linkBadge, { color: palette.textMuted }]}>
          {state.conflictRecords.length}
        </Text>
      </Pressable>

      <Text style={[styles.note, { color: palette.textMuted }]}>
        Conflicts are resolved using a last-updated-wins strategy: whichever version changed most
        recently is kept, and the other version is always saved to Conflict history so nothing is
        ever silently lost.
      </Text>
    </ScrollView>
  );
}

function Row({
  label,
  value,
  palette,
  danger,
}: {
  label: string;
  value: string;
  palette: ReturnType<typeof useAppTheme>["palette"];
  danger?: boolean;
}): React.JSX.Element {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, { color: palette.textMuted }]}>{label}</Text>
      <Text style={[styles.rowValue, { color: danger ? palette.danger : palette.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, paddingBottom: spacing.xxl },
  title: { ...typography.title, marginBottom: spacing.xs },
  subtitle: { ...typography.body, marginBottom: spacing.lg },
  card: { borderRadius: radius.lg, borderWidth: 1, padding: spacing.lg, marginBottom: spacing.lg },
  cardHeading: { ...typography.heading, marginBottom: spacing.sm },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: spacing.xs },
  rowLabel: { ...typography.body },
  rowValue: { ...typography.body, fontWeight: "600" },
  syncButton: {
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  syncButtonText: { ...typography.button, color: "#FFFFFF" },
  linkRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  linkText: { ...typography.body, fontWeight: "600" },
  linkBadge: { ...typography.body },
  note: { ...typography.caption },
});
