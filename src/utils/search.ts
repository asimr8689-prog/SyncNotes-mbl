import type { Note, NoteFilter, NoteTag } from "../types/models";

/** Case-insensitive substring match against a note's title and content. */
export function noteMatchesQuery(note: Note, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (q.length === 0) return true;
  return (
    note.title.toLowerCase().includes(q) || note.content.toLowerCase().includes(q)
  );
}

export interface FilterContext {
  noteTags: NoteTag[];
}

/**
 * Applies the combined search/folder/tag/archive/pin filter used by the
 * notes list and the dedicated search screen. Pure function over an
 * in-memory note array so it can be unit tested without touching SQLite.
 */
export function filterNotes(
  notes: Note[],
  filter: NoteFilter,
  context: FilterContext = { noteTags: [] }
): Note[] {
  const includeArchived = filter.includeArchived ?? false;

  return notes.filter((note) => {
    if (note.isDeleted) return false;
    if (!includeArchived && note.isArchived) return false;
    if (filter.onlyPinned && !note.isPinned) return false;
    if (filter.folderId !== undefined && filter.folderId !== null) {
      if (note.folderId !== filter.folderId) return false;
    }
    if (filter.tagId) {
      const hasTag = context.noteTags.some(
        (nt) => nt.noteId === note.id && nt.tagId === filter.tagId
      );
      if (!hasTag) return false;
    }
    if (filter.query && !noteMatchesQuery(note, filter.query)) return false;
    return true;
  });
}

/** Sort order used throughout the app: pinned first, then most-recent. */
export function sortNotes(notes: Note[]): Note[] {
  return [...notes].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    return b.updatedAt - a.updatedAt;
  });
}

export function filterAndSortNotes(
  notes: Note[],
  filter: NoteFilter,
  context?: FilterContext
): Note[] {
  return sortNotes(filterNotes(notes, filter, context));
}
