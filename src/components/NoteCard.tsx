import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Note } from "../types/models";
import { useAppTheme } from "../theme/ThemeContext";
import { noteColorSwatches, radius, spacing, typography } from "../theme/theme";
import { formatRelativeTime } from "../utils/dateUtils";
import { SyncStatusBadge } from "./SyncStatusBadge";

interface Props {
  note: Note;
  onPress: () => void;
  onLongPress?: () => void;
}

export function NoteCard({ note, onPress, onLongPress }: Props): React.JSX.Element {
  const { palette } = useAppTheme();
  const accent = noteColorSwatches[note.color ?? "default"];
  const preview = note.content.trim().replace(/\s+/g, " ");

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View style={[styles.accentBar, { backgroundColor: accent }]} />
      <View style={styles.body}>
        <View style={styles.headerRow}>
          <Text numberOfLines={1} style={[styles.title, { color: palette.text }]}>
            {note.title.trim().length > 0 ? note.title : "Untitled note"}
          </Text>
          {note.isPinned ? <Text style={styles.pinIcon}>📌</Text> : null}
        </View>
        {preview.length > 0 ? (
          <Text numberOfLines={2} style={[styles.preview, { color: palette.textMuted }]}>
            {preview}
          </Text>
        ) : null}
        <View style={styles.footerRow}>
          <Text style={[styles.timestamp, { color: palette.textMuted }]}>
            {formatRelativeTime(note.updatedAt)}
          </Text>
          <SyncStatusBadge status={note.syncStatus} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing.md,
    overflow: "hidden",
  },
  accentBar: { width: 5 },
  body: { flex: 1, padding: spacing.md },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { ...typography.heading, flexShrink: 1 },
  pinIcon: { fontSize: 14, marginLeft: spacing.xs },
  preview: { ...typography.body, marginTop: spacing.xs },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.sm,
  },
  timestamp: { ...typography.caption },
});
