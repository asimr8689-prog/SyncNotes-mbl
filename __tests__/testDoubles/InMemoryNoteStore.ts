import type { ConflictRecord, Note } from "../../src/types/models";
import type { NoteStore } from "../../src/storage/noteStore";

/**
 * In-memory stand-in for the SQLite-backed NoteStore, used so
 * SyncService's push/pull/conflict logic can be exercised in tests (and
 * via the tsx logic-test runner) without a real database driver.
 */
export class InMemoryNoteStore implements NoteStore {
  notes = new Map<string, Note>();
  conflictRecords: ConflictRecord[] = [];

  constructor(seed: Note[] = []) {
    for (const note of seed) this.notes.set(note.id, { ...note });
  }

  async getAllNotes(): Promise<Note[]> {
    return Array.from(this.notes.values()).map((n) => ({ ...n }));
  }
  async getNote(id: string): Promise<Note | null> {
    const note = this.notes.get(id);
    return note ? { ...note } : null;
  }
  async saveNote(note: Note): Promise<void> {
    this.notes.set(note.id, { ...note });
  }
  async getPendingNotes(): Promise<Note[]> {
    return Array.from(this.notes.values()).filter((n) => n.syncStatus === "pending");
  }
  async addConflictRecord(record: ConflictRecord): Promise<void> {
    this.conflictRecords.push(record);
  }
  async getConflictRecords(): Promise<ConflictRecord[]> {
    return [...this.conflictRecords];
  }
}
