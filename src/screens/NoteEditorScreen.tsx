import React, { useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";
import { useApp } from "../state/AppContext";
import { useAppTheme } from "../theme/ThemeContext";
import { spacing, typography } from "../theme/theme";
import { ColorSwatchPicker } from "../components/ColorSwatchPicker";
import { Chip } from "../components/Chip";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { validateNoteInput } from "../utils/validation";
import type { NoteColor } from "../types/models";

type Nav = NativeStackNavigationProp<RootStackParamList, "NoteEditor">;
type Rt = RouteProp<RootStackParamList, "NoteEditor">;

export function NoteEditorScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Rt>();
  const { state, createNote, updateNote, togglePin, toggleArchive, moveToTrash } = useApp();
  const { palette } = useAppTheme();

  const existing = useMemo(
    () => state.notes.find((n) => n.id === route.params?.noteId) ?? null,
    [route.params?.noteId, state.notes]
  );

  const [title, setTitle] = useState(existing?.title ?? "");
  const [content, setContent] = useState(existing?.content ?? "");
  const [color, setColor] = useState<NoteColor>(existing?.color ?? "default");
  const [folderId, setFolderId] = useState<string | null>(existing?.folderId ?? null);
  const [tagIds, setTagIds] = useState<string[]>(
    existing ? state.noteTags.filter((nt) => nt.noteId === existing.id).map((nt) => nt.tagId) : []
  );
  const [confirmDelete, setConfirmDelete] = useState(false);

  const toggleTag = (tagId: string) => {
    setTagIds((prev) => (prev.includes(tagId) ? prev.filter((t) => t !== tagId) : [...prev, tagId]));
  };

  const save = () => {
    const result = validateNoteInput({ title, content });
    if (!result.valid) {
      Alert.alert("Can't save note", result.errors.join("\n"));
      return;
    }
    if (existing) {
      updateNote(existing.id, { title, content, color, folderId, tagIds });
    } else {
      createNote({ title, content, color, folderId, tagIds });
    }
    navigation.goBack();
  };

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Title"
          placeholderTextColor={palette.textMuted}
          style={[styles.titleInput, { color: palette.text }]}
          maxLength={120}
        />
        <TextInput
          value={content}
          onChangeText={setContent}
          placeholder="Start writing..."
          placeholderTextColor={palette.textMuted}
          style={[styles.contentInput, { color: palette.text }]}
          multiline
          textAlignVertical="top"
        />

        <Text style={[styles.sectionLabel, { color: palette.textMuted }]}>Color</Text>
        <ColorSwatchPicker value={color} onChange={setColor} />

        {state.folders.length > 0 ? (
          <>
            <Text style={[styles.sectionLabel, { color: palette.textMuted }]}>Folder</Text>
            <View style={styles.chipRow}>
              <Chip label="None" selected={folderId === null} onPress={() => setFolderId(null)} />
              {state.folders.map((folder) => (
                <Chip
                  key={folder.id}
                  label={folder.name}
                  selected={folderId === folder.id}
                  onPress={() => setFolderId(folder.id)}
                />
              ))}
            </View>
          </>
        ) : null}

        {state.tags.length > 0 ? (
          <>
            <Text style={[styles.sectionLabel, { color: palette.textMuted }]}>Tags</Text>
            <View style={styles.chipRow}>
              {state.tags.map((tag) => (
                <Chip
                  key={tag.id}
                  label={`#${tag.name}`}
                  selected={tagIds.includes(tag.id)}
                  onPress={() => toggleTag(tag.id)}
                />
              ))}
            </View>
          </>
        ) : null}

        {existing ? (
          <View style={styles.existingActions}>
            <Pressable onPress={() => togglePin(existing.id)} style={styles.actionRow}>
              <Text style={[styles.actionText, { color: palette.text }]}>
                {existing.isPinned ? "Unpin note" : "Pin note"}
              </Text>
            </Pressable>
            <Pressable onPress={() => toggleArchive(existing.id)} style={styles.actionRow}>
              <Text style={[styles.actionText, { color: palette.text }]}>
                {existing.isArchived ? "Unarchive note" : "Archive note"}
              </Text>
            </Pressable>
            <Pressable onPress={() => setConfirmDelete(true)} style={styles.actionRow}>
              <Text style={[styles.actionText, { color: palette.danger }]}>Move to trash</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: palette.border }]}>
        <Pressable onPress={() => navigation.goBack()} style={styles.footerButton}>
          <Text style={[styles.footerButtonText, { color: palette.textMuted }]}>Cancel</Text>
        </Pressable>
        <Pressable
          onPress={save}
          style={[styles.footerButton, styles.saveButton, { backgroundColor: palette.accent }]}
        >
          <Text style={[styles.footerButtonText, { color: "#FFFFFF" }]}>Save</Text>
        </Pressable>
      </View>

      <ConfirmDialog
        visible={confirmDelete}
        title="Move to trash?"
        message="You can restore this note from Trash within Settings."
        confirmLabel="Move to trash"
        destructive
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          if (existing) moveToTrash(existing.id);
          setConfirmDelete(false);
          navigation.goBack();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xxl },
  titleInput: { ...typography.title, marginBottom: spacing.sm },
  contentInput: { ...typography.body, minHeight: 160, marginBottom: spacing.lg },
  sectionLabel: { ...typography.caption, fontWeight: "700", textTransform: "uppercase", marginBottom: spacing.sm },
  chipRow: { flexDirection: "row", flexWrap: "wrap", marginBottom: spacing.lg },
  existingActions: { marginTop: spacing.md },
  actionRow: { paddingVertical: spacing.sm },
  actionText: { ...typography.body, fontWeight: "600" },
  footer: {
    flexDirection: "row",
    borderTopWidth: 1,
    padding: spacing.md,
    gap: spacing.md,
  },
  footerButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.md,
    borderRadius: 12,
  },
  saveButton: {},
  footerButtonText: { ...typography.button },
});
