import type { Note } from "../../src/types/models";

let counter = 0;

export function makeNote(partial: Partial<Note> = {}): Note {
  counter += 1;
  const now = Date.now();
  return {
    id: `note_${counter}`,
    title: `Note ${counter}`,
    content: "",
    color: "default",
    folderId: null,
    isPinned: false,
    isArchived: false,
    isDeleted: false,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    syncStatus: "synced",
    remoteUpdatedAt: now,
    ...partial,
  };
}
