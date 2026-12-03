import type { Folder, Note, Tag } from "../types/models";
import { generateId } from "../utils/idGenerator";

/**
 * Sample content shown on first launch so the app isn't empty. Entirely
 * optional - Settings > "Clear demo content" wipes it (and only it, via a
 * dedicated flag) without touching anything the user has since created.
 */
export function buildDemoContent(now: number = Date.now()): {
  folders: Folder[];
  tags: Tag[];
  notes: Note[];
  noteTagLinks: Array<{ noteId: string; tagId: string }>;
} {
  const day = 86_400_000;

  const folderWork: Folder = {
    id: generateId("folder"),
    name: "Work",
    color: "blue",
    createdAt: now - 10 * day,
    updatedAt: now - 10 * day,
  };
  const folderPersonal: Folder = {
    id: generateId("folder"),
    name: "Personal",
    color: "green",
    createdAt: now - 9 * day,
    updatedAt: now - 9 * day,
  };
  const folderIdeas: Folder = {
    id: generateId("folder"),
    name: "Ideas",
    color: "purple",
    createdAt: now - 8 * day,
    updatedAt: now - 8 * day,
  };

  const tagUrgent: Tag = { id: generateId("tag"), name: "urgent", createdAt: now - 9 * day };
  const tagReading: Tag = { id: generateId("tag"), name: "reading", createdAt: now - 7 * day };
  const tagRecipe: Tag = { id: generateId("tag"), name: "recipe", createdAt: now - 5 * day };

  function note(partial: Partial<Note> & Pick<Note, "title" | "content">): Note {
    return {
      id: generateId("note"),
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

  const welcomeNote = note({
    title: "Welcome to SyncNotes",
    content:
      "This is a sample note. SyncNotes works fully offline: everything you write is saved to the device immediately. Head to the Sync Center tab any time to push your changes to the simulated cloud and see how conflicts are handled.\n\nYou can clear all of this sample content from Settings whenever you're ready to start fresh.",
    isPinned: true,
    color: "blue",
    createdAt: now - 6 * day,
    updatedAt: now - 2 * day,
    remoteUpdatedAt: now - 2 * day,
  });

  const standupNote = note({
    title: "Monday standup notes",
    content:
      "- Ship the SyncNotes sync center UI\n- Review conflict-resolution PR\n- Follow up with design on folder color picker",
    folderId: folderWork.id,
    color: "orange",
    createdAt: now - 4 * day,
    updatedAt: now - 1 * day,
    remoteUpdatedAt: now - 1 * day,
  });

  const bookNote = note({
    title: "Books to read this year",
    content: "1. Project Hail Mary\n2. The Pragmatic Programmer\n3. Atomic Habits (re-read)",
    folderId: folderPersonal.id,
    color: "green",
    createdAt: now - 6 * day,
    updatedAt: now - 3 * day,
    remoteUpdatedAt: now - 3 * day,
  });

  const recipeNote = note({
    title: "Weeknight pasta",
    content:
      "Garlic, olive oil, chili flakes, canned tomatoes, basil. Simmer 20 min, toss with pasta and parmesan.",
    folderId: folderPersonal.id,
    color: "yellow",
    createdAt: now - 3 * day,
    updatedAt: now - 3 * day,
    remoteUpdatedAt: now - 3 * day,
  });

  const ideaNote = note({
    title: "App idea: habit tracker widget",
    content:
      "Small home-screen widget showing today's streak for up to 3 habits. Tap to mark done. No onboarding - just works.",
    folderId: folderIdeas.id,
    color: "purple",
    isPinned: true,
    createdAt: now - 2 * day,
    updatedAt: now - 2 * day,
    remoteUpdatedAt: now - 2 * day,
  });

  const archivedNote = note({
    title: "Old apartment move checklist",
    content: "Already moved - keeping this around for reference on the next move.",
    isArchived: true,
    createdAt: now - 60 * day,
    updatedAt: now - 55 * day,
    remoteUpdatedAt: now - 55 * day,
  });

  const draftNote = note({
    title: "Draft: quarterly goals",
    content: "Still thinking this through - not synced yet.",
    folderId: folderWork.id,
    syncStatus: "pending",
    remoteUpdatedAt: null,
    createdAt: now - 1 * 3_600_000,
    updatedAt: now - 1 * 3_600_000,
  });

  const notes = [
    welcomeNote,
    standupNote,
    bookNote,
    recipeNote,
    ideaNote,
    archivedNote,
    draftNote,
  ];

  const noteTagLinks = [
    { noteId: standupNote.id, tagId: tagUrgent.id },
    { noteId: bookNote.id, tagId: tagReading.id },
    { noteId: recipeNote.id, tagId: tagRecipe.id },
  ];

  return {
    folders: [folderWork, folderPersonal, folderIdeas],
    tags: [tagUrgent, tagReading, tagRecipe],
    notes,
    noteTagLinks,
  };
}
