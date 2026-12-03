import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { useApp } from "../state/AppContext";
import { useAppTheme } from "../theme/ThemeContext";
import { radius, spacing, typography } from "../theme/theme";
import { ConfirmDialog } from "../components/ConfirmDialog";
import type { ThemePreference } from "../types/models";

const THEME_OPTIONS: { label: string; value: ThemePreference }[] = [
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" },
  { label: "System", value: "system" },
];

export function SettingsScreen(): React.JSX.Element {
  const { state, setTheme, setAutoSync, clearDemoContent } = useApp();
  const { palette } = useAppTheme();
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <ScrollView style={{ backgroundColor: palette.background }} contentContainerStyle={styles.container}>
      <Text style={[styles.title, { color: palette.text }]}>Settings</Text>

      <Text style={[styles.sectionLabel, { color: palette.textMuted }]}>Appearance</Text>
      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <View style={styles.optionRow}>
          {THEME_OPTIONS.map((option) => {
            const selected = state.settings.theme === option.value;
            return (
              <Pressable
                key={option.value}
                onPress={() => setTheme(option.value)}
                style={[
                  styles.themeOption,
                  {
                    backgroundColor: selected ? palette.accent : palette.surfaceAlt,
                    borderColor: selected ? palette.accent : palette.border,
                  },
                ]}
              >
                <Text style={{ color: selected ? "#FFFFFF" : palette.text, fontWeight: "600" }}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Text style={[styles.sectionLabel, { color: palette.textMuted }]}>Sync</Text>
      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.rowTitle, { color: palette.text }]}>Auto-sync reminder</Text>
            <Text style={[styles.rowMeta, { color: palette.textMuted }]}>
              Shows a reminder badge on the Sync tab when changes are pending.
            </Text>
          </View>
          <Switch value={state.settings.autoSyncEnabled} onValueChange={setAutoSync} />
        </View>
      </View>

      <Text style={[styles.sectionLabel, { color: palette.textMuted }]}>Data</Text>
      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <Text style={[styles.rowTitle, { color: palette.text }]}>
          {state.notes.length} note{state.notes.length === 1 ? "" : "s"} · {state.folders.length} folder
          {state.folders.length === 1 ? "" : "s"} · {state.tags.length} tag{state.tags.length === 1 ? "" : "s"}
        </Text>
        {!state.settings.demoContentCleared ? (
          <Pressable onPress={() => setConfirmClear(true)} style={styles.destructiveRow}>
            <Text style={[styles.destructiveText, { color: palette.danger }]}>Clear sample content</Text>
          </Pressable>
        ) : (
          <Text style={[styles.rowMeta, { color: palette.textMuted, marginTop: spacing.sm }]}>
            Sample content has been cleared.
          </Text>
        )}
      </View>

      <Text style={[styles.footer, { color: palette.textMuted }]}>SyncNotes · Portfolio build</Text>

      <ConfirmDialog
        visible={confirmClear}
        title="Clear sample content?"
        message="Removes every demo note, folder and tag so you can start fresh. This can't be undone."
        confirmLabel="Clear"
        destructive
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          clearDemoContent();
          setConfirmClear(false);
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, paddingBottom: spacing.xxl },
  title: { ...typography.title, marginBottom: spacing.lg },
  sectionLabel: {
    ...typography.caption,
    fontWeight: "700",
    textTransform: "uppercase",
    marginBottom: spacing.sm,
  },
  card: { borderWidth: 1, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.lg },
  optionRow: { flexDirection: "row", gap: spacing.sm },
  themeOption: { flex: 1, borderWidth: 1, borderRadius: radius.md, paddingVertical: spacing.sm, alignItems: "center" },
  switchRow: { flexDirection: "row", alignItems: "center" },
  rowTitle: { ...typography.body, fontWeight: "600" },
  rowMeta: { ...typography.caption },
  destructiveRow: { marginTop: spacing.md },
  destructiveText: { ...typography.body, fontWeight: "600" },
  footer: { ...typography.caption, textAlign: "center", marginTop: spacing.lg },
});
