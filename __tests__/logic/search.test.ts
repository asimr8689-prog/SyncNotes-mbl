import { describe, expect, it } from "../../scripts/testShim";
import { filterAndSortNotes, filterNotes, noteMatchesQuery, sortNotes } from "../../src/utils/search";
import { makeNote } from "../testDoubles/noteFactory";

describe("noteMatchesQuery", () => {
  it("matches on title case-insensitively", () => {
    const note = makeNote({ title: "Grocery List", content: "" });
    expect(noteMatchesQuery(note, "grocery")).toBe(true);
  });

  it("matches on content", () => {
    const note = makeNote({ title: "", content: "buy milk and eggs" });
    expect(noteMatchesQuery(note, "eggs")).toBe(true);
  });

  it("returns false when neither field matches", () => {
    const note = makeNote({ title: "Taxes", content: "file by April" });
    expect(noteMatchesQuery(note, "vacation")).toBe(false);
  });

  it("treats an empty query as matching everything", () => {
    const note = makeNote({ title: "Anything", content: "" });
    expect(noteMatchesQuery(note, "")).toBe(true);
  });
});

describe("filterNotes", () => {
  it("excludes deleted notes always", () => {
    const notes = [makeNote({ isDeleted: true })];
    expect(filterNotes(notes, {})).toHaveLength(0);
  });

  it("excludes archived notes unless includeArchived is set", () => {
    const notes = [makeNote({ isArchived: true })];
    expect(filterNotes(notes, {})).toHaveLength(0);
    expect(filterNotes(notes, { includeArchived: true })).toHaveLength(1);
  });

  it("filters by folderId", () => {
    const notes = [makeNote({ folderId: "f1" }), makeNote({ folderId: "f2" })];
    expect(filterNotes(notes, { folderId: "f1" })).toHaveLength(1);
  });

  it("filters by tagId using the join table", () => {
    const tagged = makeNote();
    const untagged = makeNote();
    const notes = [tagged, untagged];
    const result = filterNotes(
      notes,
      { tagId: "t1" },
      { noteTags: [{ noteId: tagged.id, tagId: "t1" }] }
    );
    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe(tagged.id);
  });

  it("filters onlyPinned", () => {
    const notes = [makeNote({ isPinned: true }), makeNote({ isPinned: false })];
    expect(filterNotes(notes, { onlyPinned: true })).toHaveLength(1);
  });

  it("applies a text query on top of other filters", () => {
    const notes = [makeNote({ title: "Shopping", folderId: "f1" }), makeNote({ title: "Work", folderId: "f1" })];
    expect(filterNotes(notes, { folderId: "f1", query: "shop" })).toHaveLength(1);
  });
});

describe("sortNotes", () => {
  it("puts pinned notes first regardless of recency", () => {
    const older = makeNote({ isPinned: true, updatedAt: 100 });
    const newer = makeNote({ isPinned: false, updatedAt: 999 });
    const sorted = sortNotes([newer, older]);
    expect(sorted[0]?.id).toBe(older.id);
  });

  it("orders same-pin-state notes by most recently updated first", () => {
    const old = makeNote({ updatedAt: 100 });
    const recent = makeNote({ updatedAt: 500 });
    const sorted = sortNotes([old, recent]);
    expect(sorted[0]?.id).toBe(recent.id);
  });
});

describe("filterAndSortNotes", () => {
  it("combines filtering and sorting", () => {
    const keep = makeNote({ folderId: "f1", isPinned: true, updatedAt: 1 });
    const alsoKeep = makeNote({ folderId: "f1", isPinned: false, updatedAt: 2 });
    const drop = makeNote({ folderId: "f2" });
    const result = filterAndSortNotes([drop, alsoKeep, keep], { folderId: "f1" });
    expect(result).toHaveLength(2);
    expect(result[0]?.id).toBe(keep.id);
  });
});
