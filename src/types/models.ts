/**
 * Core domain models for SyncNotes.
 *
 * Local SQLite storage is the single source of truth for the app. Every
 * mutable entity carries sync bookkeeping fields (`syncStatus`,
 * `updatedAt`, `remoteUpdatedAt`) used by the simulated sync service to
 * detect pending changes and conflicts against the mock remote store.
 */

export type ID = string;

/** Lifecycle of a record with respect to the simulated remote store. */
export type SyncStatus = "synced" | "pending" | "conflict";

export interface Note {
  id: ID;
  title: string;
  content: string;
  color: NoteColor | null;
  folderId: ID | null;
  isPinned: boolean;
  isArchived: boolean;
  isDeleted: boolean;
  createdAt: number; // epoch ms
  updatedAt: number; // epoch ms, local last-write time
  deletedAt: number | null;
  syncStatus: SyncStatus;
  remoteUpdatedAt: number | null; // last known value from remote, for conflict detection
}

export type NoteColor =
  | "default"
  | "red"
  | "orange"
  | "yellow"
  | "green"
  | "teal"
  | "blue"
  | "purple";

export interface Folder {
  id: ID;
  name: string;
  color: NoteColor;
  createdAt: number;
  updatedAt: number;
}

export interface Tag {
  id: ID;
  name: string;
  createdAt: number;
}

/** Join row between notes and tags (many-to-many). */
export interface NoteTag {
  noteId: ID;
  tagId: ID;
}

export type ThemePreference = "light" | "dark" | "system";

export interface Settings {
  theme: ThemePreference;
  autoSyncEnabled: boolean;
  demoContentCleared: boolean;
}

/** A recoverable copy of a note version that lost a sync conflict. */
export interface ConflictRecord {
  id: ID;
  noteId: ID;
  reason: "local-overwritten" | "remote-overwritten";
  losingVersion: Note;
  winningUpdatedAt: number;
  losingUpdatedAt: number;
  createdAt: number;
}

export interface SyncState {
  lastSyncAt: number | null;
  isSyncing: boolean;
  pendingCount: number;
  lastResult: SyncResult | null;
}

export interface SyncResult {
  startedAt: number;
  finishedAt: number;
  pushed: number;
  pulled: number;
  conflictsResolved: number;
  errors: string[];
}

/** Input shape for creating a note, before ids/timestamps are assigned. */
export interface NewNoteInput {
  title: string;
  content: string;
  color?: NoteColor;
  folderId?: ID | null;
  tagIds?: ID[];
}

export interface NoteFilter {
  query?: string;
  folderId?: ID | null;
  tagId?: ID | null;
  includeArchived?: boolean;
  onlyPinned?: boolean;
}
