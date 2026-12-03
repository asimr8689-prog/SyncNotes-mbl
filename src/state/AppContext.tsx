import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from "react";
import { getDatabase } from "../storage/database";
import { NotesRepository } from "../storage/notesRepository";
import { FoldersRepository } from "../storage/foldersRepository";
import { TagsRepository } from "../storage/tagsRepository";
import { SettingsRepository } from "../storage/settingsRepository";
import { SqliteNoteStore } from "../storage/sqliteNoteStore";
import { MockRemoteStore } from "../services/mockRemoteStore";
import { SyncService } from "../services/syncService";
import { buildDemoContent } from "../constants/demoData";
import { generateId } from "../utils/idGenerator";
import { appReducer, initialAppState, type AppState } from "./appReducer";
import type {
  Folder,
  NewNoteInput,
  Note,
  NoteColor,
  Settings,
  Tag,
  ThemePreference,
} from "../types/models";

interface AppContextValue {
  state: AppState;
  createNote: (input: NewNoteInput) => Note;
  updateNote: (id: string, changes: Partial<NewNoteInput>) => void;
  togglePin: (id: string) => void;
  toggleArchive: (id: string) => void;
  moveToTrash: (id: string) => void;
  restoreFromTrash: (id: string) => void;
  permanentlyDelete: (id: string) => void;
  emptyTrash: () => void;
  createFolder: (name: string, color: NoteColor) => Folder;
  renameFolder: (id: string, name: string) => void;
  deleteFolder: (id: string) => void;
  createTag: (name: string) => Tag;
  deleteTag: (id: string) => void;
  setTheme: (theme: ThemePreference) => void;
  setAutoSync: (enabled: boolean) => void;
  clearDemoContent: () => void;
  runSync: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const [state, dispatch] = useReducer(appReducer, initialAppState);

  const db = useMemo(() => getDatabase(), []);
  const notesRepo = useMemo(() => new NotesRepository(db), [db]);
  const foldersRepo = useMemo(() => new FoldersRepository(db), [db]);
  const tagsRepo = useMemo(() => new TagsRepository(db), [db]);
  const settingsRepo = useMemo(() => new SettingsRepository(db), [db]);
  const remoteStore = useRef(new MockRemoteStore()).current;
  const syncService = useMemo(
    () => new SyncService(new SqliteNoteStore(notesRepo), remoteStore),
    [notesRepo, remoteStore]
  );

  // One-time hydration: load persisted data, or seed demo content on a
  // genuinely empty, never-cleared database.
  useEffect(() => {
    const existingNotes = notesRepo.getAll();
    const existingFolders = foldersRepo.getAll();
    const settings = settingsRepo.get();

    if (existingNotes.length === 0 && existingFolders.length === 0 && !settings.demoContentCleared) {
      const demo = buildDemoContent();
      for (const folder of demo.folders) foldersRepo.upsert(folder);
      for (const tag of demo.tags) tagsRepo.upsert(tag);
      for (const note of demo.notes) notesRepo.upsert(note);
      for (const link of demo.noteTagLinks) {
        const current = notesRepo.getTagsForNote(link.noteId);
        notesRepo.setTagsForNote(link.noteId, [...current, link.tagId]);
      }
      // Seed the mock remote with everything that's already "synced" so a
      // first sync pass has something consistent to compare against.
      for (const note of demo.notes.filter((n) => n.syncStatus === "synced")) {
        remoteStore.seedRemoteChange(note);
      }
    }

    dispatch({
      type: "HYDRATE",
      payload: {
        notes: notesRepo.getAll(),
        folders: foldersRepo.getAll(),
        tags: tagsRepo.getAll(),
        noteTags: notesRepo.getNoteTags(),
        conflictRecords: notesRepo.getConflictRecords(),
        settings: settingsRepo.get(),
        lastSyncAt: settingsRepo.getLastSyncAt(),
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createNote = useCallback(
    (input: NewNoteInput): Note => {
      const now = Date.now();
      const note: Note = {
        id: generateId("note"),
        title: input.title,
        content: input.content,
        color: input.color ?? "default",
        folderId: input.folderId ?? null,
        isPinned: false,
        isArchived: false,
        isDeleted: false,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
        syncStatus: "pending",
        remoteUpdatedAt: null,
      };
      notesRepo.upsert(note);
      if (input.tagIds?.length) notesRepo.setTagsForNote(note.id, input.tagIds);
      dispatch({ type: "UPSERT_NOTE", payload: note });
      if (input.tagIds?.length) {
        dispatch({ type: "SET_NOTE_TAGS", payload: { noteId: note.id, tagIds: input.tagIds } });
      }
      return note;
    },
    [notesRepo]
  );

  const persistNoteChange = useCallback(
    (id: string, changes: Partial<Note>) => {
      const current = state.notes.find((n) => n.id === id);
      if (!current) return;
      const updated: Note = { ...current, ...changes, updatedAt: Date.now(), syncStatus: "pending" };
      notesRepo.upsert(updated);
      dispatch({ type: "UPSERT_NOTE", payload: updated });
    },
    [notesRepo, state.notes]
  );

  const updateNote = useCallback(
    (id: string, changes: Partial<NewNoteInput>) => {
      persistNoteChange(id, changes as Partial<Note>);
      if (changes.tagIds) {
        notesRepo.setTagsForNote(id, changes.tagIds);
        dispatch({ type: "SET_NOTE_TAGS", payload: { noteId: id, tagIds: changes.tagIds } });
      }
    },
    [notesRepo, persistNoteChange]
  );

  const togglePin = useCallback(
    (id: string) => {
      const current = state.notes.find((n) => n.id === id);
      if (current) persistNoteChange(id, { isPinned: !current.isPinned });
    },
    [persistNoteChange, state.notes]
  );

  const toggleArchive = useCallback(
    (id: string) => {
      const current = state.notes.find((n) => n.id === id);
      if (current) persistNoteChange(id, { isArchived: !current.isArchived });
    },
    [persistNoteChange, state.notes]
  );

  const moveToTrash = useCallback(
    (id: string) => persistNoteChange(id, { isDeleted: true, deletedAt: Date.now() }),
    [persistNoteChange]
  );

  const restoreFromTrash = useCallback(
    (id: string) => persistNoteChange(id, { isDeleted: false, deletedAt: null }),
    [persistNoteChange]
  );

  const permanentlyDelete = useCallback(
    (id: string) => {
      notesRepo.hardDelete(id);
      dispatch({ type: "REMOVE_NOTE_HARD", payload: { id } });
    },
    [notesRepo]
  );

  const emptyTrash = useCallback(() => {
    const trashed = notesRepo.getTrashed();
    for (const note of trashed) {
      notesRepo.hardDelete(note.id);
      dispatch({ type: "REMOVE_NOTE_HARD", payload: { id: note.id } });
    }
  }, [notesRepo]);

  const createFolder = useCallback(
    (name: string, color: NoteColor): Folder => {
      const now = Date.now();
      const folder: Folder = { id: generateId("folder"), name: name.trim(), color, createdAt: now, updatedAt: now };
      foldersRepo.upsert(folder);
      dispatch({ type: "UPSERT_FOLDER", payload: folder });
      return folder;
    },
    [foldersRepo]
  );

  const renameFolder = useCallback(
    (id: string, name: string) => {
      const current = state.folders.find((f) => f.id === id);
      if (!current) return;
      const updated = { ...current, name: name.trim(), updatedAt: Date.now() };
      foldersRepo.upsert(updated);
      dispatch({ type: "UPSERT_FOLDER", payload: updated });
    },
    [foldersRepo, state.folders]
  );

  const deleteFolder = useCallback(
    (id: string) => {
      notesRepo.setFolderToNull(id);
      foldersRepo.delete(id);
      dispatch({ type: "REMOVE_FOLDER", payload: { id } });
    },
    [foldersRepo, notesRepo]
  );

  const createTag = useCallback(
    (name: string): Tag => {
      const tag: Tag = { id: generateId("tag"), name: name.trim(), createdAt: Date.now() };
      tagsRepo.upsert(tag);
      dispatch({ type: "UPSERT_TAG", payload: tag });
      return tag;
    },
    [tagsRepo]
  );

  const deleteTag = useCallback(
    (id: string) => {
      tagsRepo.delete(id);
      dispatch({ type: "REMOVE_TAG", payload: { id } });
    },
    [tagsRepo]
  );

  const persistSettings = useCallback(
    (partial: Partial<Settings>) => {
      const next = settingsRepo.set(partial);
      dispatch({ type: "SET_SETTINGS", payload: next });
    },
    [settingsRepo]
  );

  const setTheme = useCallback((theme: ThemePreference) => persistSettings({ theme }), [persistSettings]);
  const setAutoSync = useCallback(
    (enabled: boolean) => persistSettings({ autoSyncEnabled: enabled }),
    [persistSettings]
  );

  const clearDemoContent = useCallback(() => {
    notesRepo.clearDemoContent();
    foldersRepo.deleteAll();
    tagsRepo.deleteAll();
    persistSettings({ demoContentCleared: true });
    dispatch({ type: "CLEAR_DEMO_CONTENT" });
  }, [foldersRepo, notesRepo, persistSettings, tagsRepo]);

  const runSync = useCallback(async () => {
    dispatch({ type: "SYNC_START" });
    const result = await syncService.sync();
    settingsRepo.setLastSyncAt(result.finishedAt);
    dispatch({
      type: "SYNC_FINISH",
      payload: {
        result,
        notes: notesRepo.getAll(),
        conflictRecords: notesRepo.getConflictRecords(),
      },
    });
  }, [notesRepo, settingsRepo, syncService]);

  const value: AppContextValue = {
    state,
    createNote,
    updateNote,
    togglePin,
    toggleArchive,
    moveToTrash,
    restoreFromTrash,
    permanentlyDelete,
    emptyTrash,
    createFolder,
    renameFolder,
    deleteFolder,
    createTag,
    deleteTag,
    setTheme,
    setAutoSync,
    clearDemoContent,
    runSync,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within an AppProvider");
  return ctx;
}
