import React, { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useApp } from "../state/AppContext";
import { useAppTheme } from "../theme/ThemeContext";
import { radius, spacing, typography } from "../theme/theme";
import { EmptyState } from "../components/EmptyState";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { formatRelativeTime } from "../utils/dateUtils";

export function TrashScreen(): React.JSX.Element {
  const { state, restoreFromTrash, permanentlyDelete, emptyTrash } = useApp();
  const { palette } = useAppTheme();
  const [confirmEmpty, setConfirmEmpty] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const trashed = useMemo(
    () => state.notes.filter((n) => n.isDeleted).sort((a, b) => (b.deletedAt ?? 0) - (a.deletedAt ?? 0)),
    [state.notes]
  );

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: palette.text }]}>Trash</Text>
        {trashed.length > 0 ? (
          <Pressable onPress={() => setConfirmEmpty(true)}>
            <Text style={[styles.headerAction, { color: palette.danger }]}>Empty trash</Text>
          </Pressable>
        ) : null}
      </View>

      {trashed.length === 0 ? (
        <EmptyState icon="🗑️" title="Trash is empty" message="Deleted notes stay here until you remove them for good." />
      ) : (
        <FlatList
          data={trashed}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={[styles.row, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <View style={styles.rowBody}>
                <Text numberOfLines={1} style={[styles.rowTitle, { color: palette.text }]}>
                  {item.title || "Untitled note"}
                </Text>
                <Text style={[styles.rowMeta, { color: palette.textMuted }]}>
                  Deleted {formatRelativeTime(item.deletedAt ?? item.updatedAt)}
                </Text>
              </View>
              <Pressable onPress={() => restoreFromTrash(item.id)} style={styles.rowAction}>
                <Text style={[styles.rowActionText, { color: palette.accent }]}>Restore</Text>
              </Pressable>
              <Pressable onPress={() => setConfirmDeleteId(item.id)} style={styles.rowAction}>
                <Text style={[styles.rowActionText, { color: palette.danger }]}>Delete</Text>
              </Pressable>
            </View>
          )}
        />
      )}

      <ConfirmDialog
        visible={confirmEmpty}
        title="Empty trash?"
        message={`This permanently deletes ${trashed.length} note${trashed.length === 1 ? "" : "s"}. This can't be undone.`}
        confirmLabel="Empty trash"
        destructive
        onCancel={() => setConfirmEmpty(false)}
        onConfirm={() => {
          emptyTrash();
          setConfirmEmpty(false);
        }}
      />

      <ConfirmDialog
        visible={confirmDeleteId !== null}
        title="Delete permanently?"
        message="This note will be gone for good."
        confirmLabel="Delete"
        destructive
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          if (confirmDeleteId) permanentlyDelete(confirmDeleteId);
          setConfirmDeleteId(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.md },
  title: { ...typography.title },
  headerAction: { ...typography.caption, fontWeight: "700" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  rowBody: { flex: 1, marginRight: spacing.sm },
  rowTitle: { ...typography.body, fontWeight: "600" },
  rowMeta: { ...typography.caption },
  rowAction: { marginLeft: spacing.sm },
  rowActionText: { ...typography.caption, fontWeight: "700" },
});
