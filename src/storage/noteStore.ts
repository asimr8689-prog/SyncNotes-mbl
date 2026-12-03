import type { ConflictRecord, Note } from "../types/models";

/**
 * Storage-agnostic contract for everything the sync service needs from
 * local persistence. The real implementation (sqliteNoteStore.ts) talks to
 * expo-sqlite; tests and the Sync Center's own unit tests use an in-memory
 * fake (see __tests__/testDoubles.ts) so sync logic can be verified
 * without a device or SQLite driver.
 */
export interface NoteStore {
  getAllNotes(): Promise<Note[]>;
  getNote(id: string): Promise<Note | null>;
  saveNote(note: Note): Promise<void>;
  getPendingNotes(): Promise<Note[]>;
  addConflictRecord(record: ConflictRecord): Promise<void>;
  getConflictRecords(): Promise<ConflictRecord[]>;
}
