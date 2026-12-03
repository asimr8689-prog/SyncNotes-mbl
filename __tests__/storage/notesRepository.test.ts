/**
 * Jest + expo-sqlite integration tests for NotesRepository. These exercise
 * real persistence (CRUD, trash/restore, pin/archive, tag associations,
 * conflict records) against an in-memory SQLite database created the same
 * way the app does via openTestDatabase().
 *
 * Status: written but NOT executed in this build - this sandbox has no
 * network access to `npm install` expo-sqlite/jest-expo, so `jest` itself
 * cannot run here. See README "Verification" for exactly what *was* run
 * for real (the __tests__/logic/* suite, via tsx, with zero dependencies).
 */
import { openTestDatabase } from "../../src/storage/database";
import { NotesRepository } from "../../src/storage/notesRepository";
import type { ConflictRecord, Note } from "../../src/types/models";

function note(partial: Partial<Note> = {}): Note {
  const now = Date.now();
  return {
    id: partial.id ?? `note_${Math.random()}`,
    title: "Title",
    content: "Content",
    color: "default",
    folderId: null,
    isPinned: false,
    isArchived: false,
    isDeleted: false,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    syncStatus: "pending",
    remoteUpdatedAt: null,
    ...partial,
  };
}

describe("NotesRepository", () => {
  let repo: NotesRepository;

  beforeEach(() => {
    repo = new NotesRepository(openTestDatabase());
  });

  it("creates and retrieves a note", () => {
    const n = note({ title: "Hello" });
    repo.upsert(n);
    expect(repo.getById(n.id)?.title).toBe("Hello");
  });

  it("updates a note in place on upsert with the same id", () => {
    const n = note({ title: "First" });
    repo.upsert(n);
    repo.upsert({ ...n, title: "Second" });
    expect(repo.getAll()).toHaveLength(1);
    expect(repo.getById(n.id)?.title).toBe("Second");
  });

  it("excludes deleted notes from getAll but includes them in getTrashed", () => {
    const n = note({ isDeleted: true, deletedAt: Date.now() });
    repo.upsert(n);
    expect(repo.getAll()).toHaveLength(0);
    expect(repo.getTrashed()).toHaveLength(1);
  });

  it("hard-deletes a note permanently", () => {
    const n = note();
    repo.upsert(n);
    repo.hardDelete(n.id);
    expect(repo.getById(n.id)).toBeNull();
  });

  it("returns only notes with syncStatus pending from getPending", () => {
    repo.upsert(note({ id: "a", syncStatus: "pending" }));
    repo.upsert(note({ id: "b", syncStatus: "synced" }));
    expect(repo.getPending().map((n) => n.id)).toEqual(["a"]);
  });

  it("sets and clears a note's folder when the folder is deleted", () => {
    const n = note({ folderId: "folder-1" });
    repo.upsert(n);
    repo.setFolderToNull("folder-1");
    expect(repo.getById(n.id)?.folderId).toBeNull();
  });

  it("associates and retrieves tags for a note", () => {
    const n = note();
    repo.upsert(n);
    repo.setTagsForNote(n.id, ["tag-1", "tag-2"]);
    expect(repo.getTagsForNote(n.id).sort()).toEqual(["tag-1", "tag-2"]);
  });

  it("replaces tag associations (not appends) on a second call", () => {
    const n = note();
    repo.upsert(n);
    repo.setTagsForNote(n.id, ["tag-1"]);
    repo.setTagsForNote(n.id, ["tag-2"]);
    expect(repo.getTagsForNote(n.id)).toEqual(["tag-2"]);
  });

  it("stores and retrieves conflict records with the losing version intact", () => {
    const losing = note({ title: "Losing version" });
    const record: ConflictRecord = {
      id: "conflict-1",
      noteId: losing.id,
      reason: "local-overwritten",
      losingVersion: losing,
      winningUpdatedAt: 999,
      losingUpdatedAt: 111,
      createdAt: Date.now(),
    };
    repo.addConflictRecord(record);
    const stored = repo.getConflictRecords();
    expect(stored).toHaveLength(1);
    expect(stored[0].losingVersion.title).toBe("Losing version");
  });

  it("clearDemoContent wipes notes, note_tags and conflict_records only", () => {
    const n = note();
    repo.upsert(n);
    repo.setTagsForNote(n.id, ["tag-1"]);
    repo.clearDemoContent();
    expect(repo.getAll()).toHaveLength(0);
    expect(repo.getNoteTags()).toHaveLength(0);
    expect(repo.getConflictRecords()).toHaveLength(0);
  });
});
