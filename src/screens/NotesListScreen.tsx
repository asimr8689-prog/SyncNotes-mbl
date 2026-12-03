import React, { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import type { RootStackParamList } from "../navigation/types";
import { useApp } from "../state/AppContext";
import { useAppTheme } from "../theme/ThemeContext";
import { spacing, typography } from "../theme/theme";
import { NoteCard } from "../components/NoteCard";
import { EmptyState } from "../components/EmptyState";
import { Chip } from "../components/Chip";
import { filterAndSortNotes } from "../utils/search";
import type { Note } from "../types/models";

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function NotesListScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const { state } = useApp();
  const { palette } = useAppTheme();
  const [folderId, setFolderId] = useState<string | null>(null);

  const notes = useMemo(
    () =>
      filterAndSortNotes(state.notes, {
        folderId,
        includeArchived: false,
      }),
    [state.notes, folderId]
  );

  const openNote = (note?: Note) => {
    navigation.navigate("NoteEditor", { noteId: note?.id });
  };

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: palette.text }]}>Notes</Text>
        <View style={styles.headerActions}>
          <HeaderIcon label="Folders" onPress={() => navigation.navigate("Folders")} />
          <HeaderIcon label="Tags" onPress={() => navigation.navigate("Tags")} />
          <HeaderIcon label="Archive" onPress={() => navigation.navigate("Archive")} />
          <HeaderIcon label="Trash" onPress={() => navigation.navigate("Trash")} />
        </View>
      </View>

      {state.folders.length > 0 ? (
        <View style={styles.folderRow}>
          <Chip label="All" selected={folderId === null} onPress={() => setFolderId(null)} />
          {state.folders.map((folder) => (
            <Chip
              key={folder.id}
              label={folder.name}
              selected={folderId === folder.id}
              onPress={() => setFolderId(folder.id)}
            />
          ))}
        </View>
      ) : null}

      {notes.length === 0 ? (
        <EmptyState
          icon="🗒️"
          title="No notes yet"
          message="Tap the + button to write your first note."
        />
      ) : (
        <FlatList
          data={notes}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => <NoteCard note={item} onPress={() => openNote(item)} />}
        />
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="New note"
        onPress={() => openNote()}
        style={[styles.fab, { backgroundColor: palette.accent }]}
      >
        <Text style={styles.fabIcon}>+</Text>
      </Pressable>
    </View>
  );
}

function HeaderIcon({ label, onPress }: { label: string; onPress: () => void }): React.JSX.Element {
  const { palette } = useAppTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.headerIcon}>
      <Text style={[styles.headerIconText, { color: palette.accent }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { ...typography.title },
  headerActions: { flexDirection: "row" },
  headerIcon: { marginLeft: spacing.md },
  headerIconText: { ...typography.caption, fontWeight: "600" },
  folderRow: { flexDirection: "row", flexWrap: "wrap", marginTop: spacing.md },
  list: { paddingTop: spacing.md, paddingBottom: 100 },
  fab: {
    position: "absolute",
    right: spacing.lg,
    bottom: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  fabIcon: { color: "#FFFFFF", fontSize: 28, lineHeight: 30 },
});
