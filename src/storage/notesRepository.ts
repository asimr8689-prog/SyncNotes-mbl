import type { Database } from "./database";
import type { ConflictRecord, Note, NoteTag } from "../types/models";

interface NoteRow {
  id: string;
  title: string;
  content: string;
  color: string | null;
  folderId: string | null;
  isPinned: number;
  isArchived: number;
  isDeleted: number;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
  syncStatus: string;
  remoteUpdatedAt: number | null;
}

function rowToNote(row: NoteRow): Note {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    color: (row.color as Note["color"]) ?? null,
    folderId: row.folderId,
    isPinned: row.isPinned === 1,
    isArchived: row.isArchived === 1,
    isDeleted: row.isDeleted === 1,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    deletedAt: row.deletedAt,
    syncStatus: row.syncStatus as Note["syncStatus"],
    remoteUpdatedAt: row.remoteUpdatedAt,
  };
}

/**
 * SQLite-backed implementation of the app's note persistence. Kept thin:
 * all branching/decision logic (filtering, conflict resolution,
 * validation) lives in src/utils and src/services so it can be unit
 * tested without a database driver. This file only knows how to map rows
 * to models and run statements.
 */
export class NotesRepository {
  constructor(private readonly db: Database) {}

  getAll(): Note[] {
    const rows = this.db.getAllSync<NoteRow>(
      "SELECT * FROM notes WHERE isDeleted = 0 ORDER BY updatedAt DESC"
    );
    return rows.map(rowToNote);
  }

  getTrashed(): Note[] {
    const rows = this.db.getAllSync<NoteRow>(
      "SELECT * FROM notes WHERE isDeleted = 1 ORDER BY deletedAt DESC"
    );
    return rows.map(rowToNote);
  }

  getById(id: string): Note | null {
    const row = this.db.getFirstSync<NoteRow>("SELECT * FROM notes WHERE id = ?", [id]);
    return row ? rowToNote(row) : null;
  }

  getPending(): Note[] {
    const rows = this.db.getAllSync<NoteRow>(
      "SELECT * FROM notes WHERE syncStatus = 'pending'"
    );
    return rows.map(rowToNote);
  }

  upsert(note: Note): void {
    this.db.runSync(
      `INSERT INTO notes
        (id, title, content, color, folderId, isPinned, isArchived, isDeleted,
         createdAt, updatedAt, deletedAt, syncStatus, remoteUpdatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         title = excluded.title,
         content = excluded.content,
         color = excluded.color,
         folderId = excluded.folderId,
         isPinned = excluded.isPinned,
         isArchived = excluded.isArchived,
         isDeleted = excluded.isDeleted,
         updatedAt = excluded.updatedAt,
         deletedAt = excluded.deletedAt,
         syncStatus = excluded.syncStatus,
         remoteUpdatedAt = excluded.remoteUpdatedAt`,
      [
        note.id,
        note.title,
        note.content,
        note.color,
        note.folderId,
        note.isPinned ? 1 : 0,
        note.isArchived ? 1 : 0,
        note.isDeleted ? 1 : 0,
        note.createdAt,
        note.updatedAt,
        note.deletedAt,
        note.syncStatus,
        note.remoteUpdatedAt,
      ]
    );
  }

  hardDelete(id: string): void {
    this.db.runSync("DELETE FROM notes WHERE id = ?", [id]);
  }

  setFolderToNull(folderId: string): void {
    this.db.runSync("UPDATE notes SET folderId = NULL WHERE folderId = ?", [folderId]);
  }

  // --- Tag associations -----------------------------------------------

  getNoteTags(): NoteTag[] {
    return this.db.getAllSync<NoteTag>("SELECT noteId, tagId FROM note_tags");
  }

  getTagsForNote(noteId: string): string[] {
    const rows = this.db.getAllSync<{ tagId: string }>(
      "SELECT tagId FROM note_tags WHERE noteId = ?",
      [noteId]
    );
    return rows.map((r) => r.tagId);
  }

  setTagsForNote(noteId: string, tagIds: string[]): void {
    this.db.runSync("DELETE FROM note_tags WHERE noteId = ?", [noteId]);
    for (const tagId of tagIds) {
      this.db.runSync("INSERT OR IGNORE INTO note_tags (noteId, tagId) VALUES (?, ?)", [
        noteId,
        tagId,
      ]);
    }
  }

  // --- Conflict records --------------------------------------------------

  addConflictRecord(record: ConflictRecord): void {
    this.db.runSync(
      `INSERT INTO conflict_records
        (id, noteId, reason, losingVersionJson, winningUpdatedAt, losingUpdatedAt, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        record.id,
        record.noteId,
        record.reason,
        JSON.stringify(record.losingVersion),
        record.winningUpdatedAt,
        record.losingUpdatedAt,
        record.createdAt,
      ]
    );
  }

  getConflictRecords(): ConflictRecord[] {
    const rows = this.db.getAllSync<{
      id: string;
      noteId: string;
      reason: string;
      losingVersionJson: string;
      winningUpdatedAt: number;
      losingUpdatedAt: number;
      createdAt: number;
    }>("SELECT * FROM conflict_records ORDER BY createdAt DESC");

    return rows.map((row) => ({
      id: row.id,
      noteId: row.noteId,
      reason: row.reason as ConflictRecord["reason"],
      losingVersion: JSON.parse(row.losingVersionJson) as Note,
      winningUpdatedAt: row.winningUpdatedAt,
      losingUpdatedAt: row.losingUpdatedAt,
      createdAt: row.createdAt,
    }));
  }

  clearDemoContent(): void {
    this.db.runSync("DELETE FROM notes");
    this.db.runSync("DELETE FROM note_tags");
    this.db.runSync("DELETE FROM conflict_records");
  }
}
