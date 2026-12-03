import React, { useState } from "react";
import { Alert, FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useApp } from "../state/AppContext";
import { useAppTheme } from "../theme/ThemeContext";
import { noteColorSwatches, radius, spacing, typography } from "../theme/theme";
import { EmptyState } from "../components/EmptyState";
import { ColorSwatchPicker } from "../components/ColorSwatchPicker";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { validateFolderName } from "../utils/validation";
import type { Folder, NoteColor } from "../types/models";

export function FoldersScreen(): React.JSX.Element {
  const { state, createFolder, renameFolder, deleteFolder } = useApp();
  const { palette } = useAppTheme();
  const [name, setName] = useState("");
  const [color, setColor] = useState<NoteColor>("blue");
  const [pendingDelete, setPendingDelete] = useState<Folder | null>(null);
  const [renaming, setRenaming] = useState<Folder | null>(null);
  const [renameText, setRenameText] = useState("");

  const noteCountFor = (folderId: string) =>
    state.notes.filter((n) => n.folderId === folderId && !n.isDeleted).length;

  const submit = () => {
    const result = validateFolderName(
      name,
      state.folders.map((f) => f.name)
    );
    if (!result.valid) {
      Alert.alert("Can't create folder", result.errors.join("\n"));
      return;
    }
    createFolder(name, color);
    setName("");
  };

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <Text style={[styles.title, { color: palette.text }]}>Folders</Text>

      <View style={[styles.form, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="New folder name"
          placeholderTextColor={palette.textMuted}
          style={[styles.input, { color: palette.text, borderColor: palette.border }]}
          maxLength={60}
        />
        <ColorSwatchPicker value={color} onChange={setColor} />
        <Pressable onPress={submit} style={[styles.addButton, { backgroundColor: palette.accent }]}>
          <Text style={styles.addButtonText}>Add folder</Text>
        </Pressable>
      </View>

      {state.folders.length === 0 ? (
        <EmptyState icon="📁" title="No folders yet" message="Create one above to start organizing notes." />
      ) : (
        <FlatList
          data={state.folders}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={[styles.row, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <View style={[styles.dot, { backgroundColor: noteColorSwatches[item.color] }]} />
              <View style={styles.rowBody}>
                <Text style={[styles.rowTitle, { color: palette.text }]}>{item.name}</Text>
                <Text style={[styles.rowMeta, { color: palette.textMuted }]}>
                  {noteCountFor(item.id)} note{noteCountFor(item.id) === 1 ? "" : "s"}
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  setRenameText(item.name);
                  setRenaming(item);
                }}
                style={styles.rowAction}
              >
                <Text style={[styles.rowActionText, { color: palette.accent }]}>Rename</Text>
              </Pressable>
              <Pressable onPress={() => setPendingDelete(item)} style={styles.rowAction}>
                <Text style={[styles.rowActionText, { color: palette.danger }]}>Delete</Text>
              </Pressable>
            </View>
          )}
        />
      )}

      <Modal visible={renaming !== null} transparent animationType="fade" onRequestClose={() => setRenaming(null)}>
        <View style={styles.renameBackdrop}>
          <View style={[styles.renameCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Text style={[styles.rowTitle, { color: palette.text, marginBottom: spacing.md }]}>
              Rename folder
            </Text>
            <TextInput
              value={renameText}
              onChangeText={setRenameText}
              style={[styles.input, { color: palette.text, borderColor: palette.border }]}
              maxLength={60}
              autoFocus
            />
            <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: spacing.sm }}>
              <Pressable onPress={() => setRenaming(null)} style={styles.rowAction}>
                <Text style={[styles.rowActionText, { color: palette.textMuted }]}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  if (!renaming) return;
                  const others = state.folders.filter((f) => f.id !== renaming.id).map((f) => f.name);
                  const result = validateFolderName(renameText, others);
                  if (!result.valid) {
                    Alert.alert("Can't rename folder", result.errors.join("\n"));
                    return;
                  }
                  renameFolder(renaming.id, renameText);
                  setRenaming(null);
                }}
                style={styles.rowAction}
              >
                <Text style={[styles.rowActionText, { color: palette.accent }]}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <ConfirmDialog
        visible={pendingDelete !== null}
        title="Delete folder?"
        message="Notes in this folder are not deleted - they just become unfiled."
        confirmLabel="Delete"
        destructive
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteFolder(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg },
  title: { ...typography.title, marginBottom: spacing.md },
  form: { borderWidth: 1, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.lg },
  input: { ...typography.body, borderWidth: 1, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
  addButton: { borderRadius: radius.md, paddingVertical: spacing.md, alignItems: "center", marginTop: spacing.md },
  addButtonText: { ...typography.button, color: "#FFFFFF" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  dot: { width: 12, height: 12, borderRadius: 6, marginRight: spacing.md },
  rowBody: { flex: 1 },
  rowTitle: { ...typography.body, fontWeight: "600" },
  rowMeta: { ...typography.caption },
  rowAction: { marginLeft: spacing.sm },
  rowActionText: { ...typography.caption, fontWeight: "700" },
  renameBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
  },
  renameCard: { width: "100%", maxWidth: 360, borderRadius: radius.lg, borderWidth: 1, padding: spacing.lg },
});
