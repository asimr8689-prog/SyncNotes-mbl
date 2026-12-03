import React, { useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";
import { useApp } from "../state/AppContext";
import { useAppTheme } from "../theme/ThemeContext";
import { spacing, typography } from "../theme/theme";
import { SearchBar } from "../components/SearchBar";
import { NoteCard } from "../components/NoteCard";
import { EmptyState } from "../components/EmptyState";
import { Chip } from "../components/Chip";
import { filterAndSortNotes } from "../utils/search";

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function SearchScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const { state } = useApp();
  const { palette } = useAppTheme();
  const [query, setQuery] = useState("");
  const [folderId, setFolderId] = useState<string | null>(null);
  const [tagId, setTagId] = useState<string | null>(null);
  const [includeArchived, setIncludeArchived] = useState(false);

  const results = useMemo(
    () =>
      filterAndSortNotes(
        state.notes,
        { query, folderId, tagId, includeArchived },
        { noteTags: state.noteTags }
      ),
    [state.notes, state.noteTags, query, folderId, tagId, includeArchived]
  );

  const hasActiveFilter = query.length > 0 || folderId !== null || tagId !== null;

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <Text style={[styles.title, { color: palette.text }]}>Search</Text>
      <SearchBar value={query} onChangeText={setQuery} />

      <View style={styles.chipRow}>
        <Chip label="All folders" selected={folderId === null} onPress={() => setFolderId(null)} />
        {state.folders.map((folder) => (
          <Chip
            key={folder.id}
            label={folder.name}
            selected={folderId === folder.id}
            onPress={() => setFolderId(folderId === folder.id ? null : folder.id)}
          />
        ))}
      </View>

      {state.tags.length > 0 ? (
        <View style={styles.chipRow}>
          {state.tags.map((tag) => (
            <Chip
              key={tag.id}
              label={`#${tag.name}`}
              selected={tagId === tag.id}
              onPress={() => setTagId(tagId === tag.id ? null : tag.id)}
            />
          ))}
        </View>
      ) : null}

      <View style={styles.chipRow}>
        <Chip
          label={includeArchived ? "Hiding archived" : "Include archived"}
          selected={includeArchived}
          onPress={() => setIncludeArchived((v) => !v)}
        />
      </View>

      {results.length === 0 ? (
        <EmptyState
          icon="🔍"
          title={hasActiveFilter ? "No matching notes" : "Search your notes"}
          message={
            hasActiveFilter
              ? "Try a different search term or clear your filters."
              : "Type above or pick a folder/tag to filter."
          }
        />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <NoteCard note={item} onPress={() => navigation.navigate("NoteEditor", { noteId: item.id })} />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
  title: { ...typography.title, marginBottom: spacing.md },
  chipRow: { flexDirection: "row", flexWrap: "wrap" },
  list: { paddingTop: spacing.sm, paddingBottom: spacing.xxl },
});
