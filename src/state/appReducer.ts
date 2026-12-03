import type {
  ConflictRecord,
  Folder,
  Note,
  NoteTag,
  Settings,
  SyncState,
  Tag,
} from "../types/models";

export interface AppState {
  isReady: boolean;
  notes: Note[];
  folders: Folder[];
  tags: Tag[];
  noteTags: NoteTag[];
  conflictRecords: ConflictRecord[];
  settings: Settings;
  sync: SyncState;
}

export const initialAppState: AppState = {
  isReady: false,
  notes: [],
  folders: [],
  tags: [],
  noteTags: [],
  conflictRecords: [],
  settings: { theme: "system", autoSyncEnabled: false, demoContentCleared: false },
  sync: { lastSyncAt: null, isSyncing: false, pendingCount: 0, lastResult: null },
};

export type AppAction =
  | { type: "HYDRATE"; payload: Omit<AppState, "isReady" | "sync"> & { lastSyncAt: number | null } }
  | { type: "UPSERT_NOTE"; payload: Note }
  | { type: "SET_NOTE_TAGS"; payload: { noteId: string; tagIds: string[] } }
  | { type: "REMOVE_NOTE_HARD"; payload: { id: string } }
  | { type: "UPSERT_FOLDER"; payload: Folder }
  | { type: "REMOVE_FOLDER"; payload: { id: string } }
  | { type: "UPSERT_TAG"; payload: Tag }
  | { type: "REMOVE_TAG"; payload: { id: string } }
  | { type: "SET_SETTINGS"; payload: Settings }
  | { type: "SYNC_START" }
  | {
      type: "SYNC_FINISH";
      payload: { result: SyncState["lastResult"]; notes: Note[]; conflictRecords: ConflictRecord[] };
    }
  | { type: "CLEAR_DEMO_CONTENT" };

function recomputePendingCount(notes: Note[]): number {
  return notes.filter((n) => n.syncStatus === "pending" && !n.isDeleted).length;
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "HYDRATE":
      return {
        ...state,
        isReady: true,
        notes: action.payload.notes,
        folders: action.payload.folders,
        tags: action.payload.tags,
        noteTags: action.payload.noteTags,
        conflictRecords: action.payload.conflictRecords,
        settings: action.payload.settings,
        sync: { ...state.sync, lastSyncAt: action.payload.lastSyncAt, pendingCount: recomputePendingCount(action.payload.notes) },
      };

    case "UPSERT_NOTE": {
      const existingIndex = state.notes.findIndex((n) => n.id === action.payload.id);
      const notes =
        existingIndex >= 0
          ? state.notes.map((n, i) => (i === existingIndex ? action.payload : n))
          : [action.payload, ...state.notes];
      return { ...state, notes, sync: { ...state.sync, pendingCount: recomputePendingCount(notes) } };
    }

    case "SET_NOTE_TAGS": {
      const withoutNote = state.noteTags.filter((nt) => nt.noteId !== action.payload.noteId);
      const added = action.payload.tagIds.map((tagId) => ({ noteId: action.payload.noteId, tagId }));
      return { ...state, noteTags: [...withoutNote, ...added] };
    }

    case "REMOVE_NOTE_HARD": {
      const notes = state.notes.filter((n) => n.id !== action.payload.id);
      return {
        ...state,
        notes,
        noteTags: state.noteTags.filter((nt) => nt.noteId !== action.payload.id),
        sync: { ...state.sync, pendingCount: recomputePendingCount(notes) },
      };
    }

    case "UPSERT_FOLDER": {
      const existingIndex = state.folders.findIndex((f) => f.id === action.payload.id);
      const folders =
        existingIndex >= 0
          ? state.folders.map((f, i) => (i === existingIndex ? action.payload : f))
          : [...state.folders, action.payload];
      return { ...state, folders };
    }

    case "REMOVE_FOLDER":
      return {
        ...state,
        folders: state.folders.filter((f) => f.id !== action.payload.id),
        notes: state.notes.map((n) =>
          n.folderId === action.payload.id ? { ...n, folderId: null } : n
        ),
      };

    case "UPSERT_TAG": {
      const existingIndex = state.tags.findIndex((t) => t.id === action.payload.id);
      const tags =
        existingIndex >= 0
          ? state.tags.map((t, i) => (i === existingIndex ? action.payload : t))
          : [...state.tags, action.payload];
      return { ...state, tags };
    }

    case "REMOVE_TAG":
      return {
        ...state,
        tags: state.tags.filter((t) => t.id !== action.payload.id),
        noteTags: state.noteTags.filter((nt) => nt.tagId !== action.payload.id),
      };

    case "SET_SETTINGS":
      return { ...state, settings: action.payload };

    case "SYNC_START":
      return { ...state, sync: { ...state.sync, isSyncing: true } };

    case "SYNC_FINISH":
      return {
        ...state,
        notes: action.payload.notes,
        conflictRecords: action.payload.conflictRecords,
        sync: {
          isSyncing: false,
          lastResult: action.payload.result,
          lastSyncAt: action.payload.result?.finishedAt ?? state.sync.lastSyncAt,
          pendingCount: recomputePendingCount(action.payload.notes),
        },
      };

    case "CLEAR_DEMO_CONTENT":
      return {
        ...state,
        notes: [],
        folders: [],
        tags: [],
        noteTags: [],
        conflictRecords: [],
        sync: { ...state.sync, pendingCount: 0 },
        settings: { ...state.settings, demoContentCleared: true },
      };

    default:
      return state;
  }
}
