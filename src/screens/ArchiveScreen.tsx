import React, { useMemo } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";
import { useApp } from "../state/AppContext";
import { useAppTheme } from "../theme/ThemeContext";
import { spacing, typography } from "../theme/theme";
import { NoteCard } from "../components/NoteCard";
import { EmptyState } from "../components/EmptyState";
import { sortNotes } from "../utils/search";

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function ArchiveScreen(): React.JSX.Element {
  const navigation = useNavigation<Nav>();
  const { state } = useApp();
  const { palette } = useAppTheme();

  const archived = useMemo(
    () => sortNotes(state.notes.filter((n) => n.isArchived && !n.isDeleted)),
    [state.notes]
  );

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <Text style={[styles.title, { color: palette.text }]}>Archive</Text>
      {archived.length === 0 ? (
        <EmptyState icon="📦" title="Nothing archived" message="Archived notes are hidden from the main list but never deleted." />
      ) : (
        <FlatList
          data={archived}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingTop: spacing.md }}
          renderItem={({ item }) => (
            <NoteCard note={item} onPress={() => navigation.navigate("NoteEditor", { noteId: item.id })} />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg },
  title: { ...typography.title },
});
