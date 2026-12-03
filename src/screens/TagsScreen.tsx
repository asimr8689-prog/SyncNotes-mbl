import React, { useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useApp } from "../state/AppContext";
import { useAppTheme } from "../theme/ThemeContext";
import { radius, spacing, typography } from "../theme/theme";
import { EmptyState } from "../components/EmptyState";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { validateTagName } from "../utils/validation";
import type { Tag } from "../types/models";

export function TagsScreen(): React.JSX.Element {
  const { state, createTag, deleteTag } = useApp();
  const { palette } = useAppTheme();
  const [name, setName] = useState("");
  const [pendingDelete, setPendingDelete] = useState<Tag | null>(null);

  const noteCountFor = (tagId: string) =>
    state.noteTags.filter((nt) => nt.tagId === tagId).length;

  const submit = () => {
    const result = validateTagName(
      name,
      state.tags.map((t) => t.name)
    );
    if (!result.valid) {
      Alert.alert("Can't create tag", result.errors.join("\n"));
      return;
    }
    createTag(name);
    setName("");
  };

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <Text style={[styles.title, { color: palette.text }]}>Tags</Text>

      <View style={styles.form}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="new-tag-name"
          placeholderTextColor={palette.textMuted}
          autoCapitalize="none"
          style={[styles.input, { color: palette.text, borderColor: palette.border, backgroundColor: palette.surface }]}
          maxLength={30}
        />
        <Pressable onPress={submit} style={[styles.addButton, { backgroundColor: palette.accent }]}>
          <Text style={styles.addButtonText}>Add</Text>
        </Pressable>
      </View>

      {state.tags.length === 0 ? (
        <EmptyState icon="🏷️" title="No tags yet" message="Tags help you group notes across folders." />
      ) : (
        <FlatList
          data={state.tags}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={[styles.row, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <Text style={[styles.rowTitle, { color: palette.text }]}>#{item.name}</Text>
              <Text style={[styles.rowMeta, { color: palette.textMuted }]}>{noteCountFor(item.id)} notes</Text>
              <Pressable onPress={() => setPendingDelete(item)} style={styles.rowAction}>
                <Text style={[styles.rowActionText, { color: palette.danger }]}>Delete</Text>
              </Pressable>
            </View>
          )}
        />
      )}

      <ConfirmDialog
        visible={pendingDelete !== null}
        title="Delete tag?"
        message="Notes keep their content - they just lose this tag."
        confirmLabel="Delete"
        destructive
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteTag(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg },
  title: { ...typography.title, marginBottom: spacing.md },
  form: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.lg },
  input: { flex: 1, ...typography.body, borderWidth: 1, borderRadius: radius.md, padding: spacing.md },
  addButton: { borderRadius: radius.md, paddingHorizontal: spacing.lg, alignItems: "center", justifyContent: "center" },
  addButtonText: { ...typography.button, color: "#FFFFFF" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  rowTitle: { ...typography.body, fontWeight: "600", flex: 1 },
  rowMeta: { ...typography.caption, marginRight: spacing.md },
  rowAction: {},
  rowActionText: { ...typography.caption, fontWeight: "700" },
});
