import React from "react";
import { Text } from "react-native";
import { NavigationContainer, DefaultTheme, DarkTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import type { RootStackParamList, TabParamList } from "./types";
import { NotesListScreen } from "../screens/NotesListScreen";
import { SearchScreen } from "../screens/SearchScreen";
import { SyncCenterScreen } from "../screens/SyncCenterScreen";
import { SettingsScreen } from "../screens/SettingsScreen";
import { NoteEditorScreen } from "../screens/NoteEditorScreen";
import { FoldersScreen } from "../screens/FoldersScreen";
import { TagsScreen } from "../screens/TagsScreen";
import { TrashScreen } from "../screens/TrashScreen";
import { ArchiveScreen } from "../screens/ArchiveScreen";
import { ConflictHistoryScreen } from "../screens/ConflictHistoryScreen";
import { useAppTheme } from "../theme/ThemeContext";
import { useApp } from "../state/AppContext";

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const TAB_ICONS: Record<keyof TabParamList, string> = {
  NotesTab: "📝",
  SearchTab: "🔍",
  SyncTab: "🔄",
  SettingsTab: "⚙️",
};

function TabIcon({ icon, color }: { icon: string; color: string }): React.JSX.Element {
  return <Text style={{ fontSize: 18, color }}>{icon}</Text>;
}

function Tabs(): React.JSX.Element {
  const { palette } = useAppTheme();
  const { state } = useApp();
  const showSyncBadge = state.settings.autoSyncEnabled && state.sync.pendingCount > 0;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: palette.accent,
        tabBarInactiveTintColor: palette.textMuted,
        tabBarStyle: { backgroundColor: palette.surface, borderTopColor: palette.border },
        tabBarIcon: ({ color }) => (
          <TabIcon icon={TAB_ICONS[route.name as keyof TabParamList]} color={color} />
        ),
      })}
    >
      <Tab.Screen name="NotesTab" component={NotesListScreen} options={{ title: "Notes" }} />
      <Tab.Screen name="SearchTab" component={SearchScreen} options={{ title: "Search" }} />
      <Tab.Screen
        name="SyncTab"
        component={SyncCenterScreen}
        options={{
          title: "Sync",
          tabBarBadge: showSyncBadge ? state.sync.pendingCount : undefined,
        }}
      />
      <Tab.Screen name="SettingsTab" component={SettingsScreen} options={{ title: "Settings" }} />
    </Tab.Navigator>
  );
}

export function RootNavigator(): React.JSX.Element {
  const { palette, mode } = useAppTheme();

  const navTheme = {
    ...(mode === "dark" ? DarkTheme : DefaultTheme),
    colors: {
      ...(mode === "dark" ? DarkTheme.colors : DefaultTheme.colors),
      background: palette.background,
      card: palette.surface,
      text: palette.text,
      border: palette.border,
      primary: palette.accent,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: palette.surface }, headerTintColor: palette.text }}>
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen
          name="NoteEditor"
          component={NoteEditorScreen}
          options={{ title: "Note", presentation: "modal" }}
        />
        <Stack.Screen name="Folders" component={FoldersScreen} options={{ title: "Folders" }} />
        <Stack.Screen name="Tags" component={TagsScreen} options={{ title: "Tags" }} />
        <Stack.Screen name="Trash" component={TrashScreen} options={{ title: "Trash" }} />
        <Stack.Screen name="Archive" component={ArchiveScreen} options={{ title: "Archive" }} />
        <Stack.Screen
          name="ConflictHistory"
          component={ConflictHistoryScreen}
          options={{ title: "Conflict History" }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
