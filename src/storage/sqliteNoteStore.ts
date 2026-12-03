import type { NoteStore } from "./noteStore";
import type { NotesRepository } from "./notesRepository";

/**
 * Adapts the synchronous SQLite-backed NotesRepository to the async
 * NoteStore interface SyncService expects (so the same interface can be
 * satisfied by a genuinely async backend later without touching
 * SyncService).
 */
export class SqliteNoteStore implements NoteStore {
  constructor(private readonly repo: NotesRepository) {}

  async getAllNotes() {
    return this.repo.getAll();
  }
  async getNote(id: string) {
    return this.repo.getById(id);
  }
  async saveNote(note: Parameters<NotesRepository["upsert"]>[0]) {
    this.repo.upsert(note);
  }
  async getPendingNotes() {
    return this.repo.getPending();
  }
  async addConflictRecord(record: Parameters<NotesRepository["addConflictRecord"]>[0]) {
    this.repo.addConflictRecord(record);
  }
  async getConflictRecords() {
    return this.repo.getConflictRecords();
  }
}
