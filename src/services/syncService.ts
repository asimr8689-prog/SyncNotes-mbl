import type { Note, SyncResult } from "../types/models";
import type { NoteStore } from "../storage/noteStore";
import type { MockRemoteStore } from "./mockRemoteStore";
import { isConflicting, resolveConflict } from "../utils/conflict";

/**
 * Orchestrates a single manual sync pass between local storage and the
 * mock remote store:
 *
 *  1. PUSH - every locally "pending" note is compared against the
 *     remote's current copy of the same id. If the remote has moved on
 *     independently (isConflicting), run last-updated-wins conflict
 *     resolution and record the losing version. Otherwise push the local
 *     copy up as-is and mark it synced.
 *  2. PULL - any remote note the device has never seen locally (a note id
 *     with no local row) is pulled down and inserted as a synced note.
 *
 * Depends only on the NoteStore and MockRemoteStore interfaces so it can
 * run against real SQLite + the in-memory mock remote in the app, or
 * against two in-memory fakes in tests.
 */
export class SyncService {
  constructor(
    private readonly store: NoteStore,
    private readonly remote: MockRemoteStore
  ) {}

  async sync(now: number = Date.now()): Promise<SyncResult> {
    const startedAt = now;
    const errors: string[] = [];
    let pushed = 0;
    let pulled = 0;
    let conflictsResolved = 0;

    const pending = await this.store.getPendingNotes();

    for (const localNote of pending) {
      try {
        const remoteNote = await this.remote.fetchOne(localNote.id);

        if (remoteNote && isConflicting(localNote, remoteNote)) {
          const { resolved, conflictRecord } = resolveConflict(localNote, remoteNote, now);
          await this.remote.upsert(resolved);
          await this.store.saveNote(resolved);
          if (conflictRecord) {
            await this.store.addConflictRecord(conflictRecord);
            conflictsResolved += 1;
          }
        } else {
          const synced: Note = {
            ...localNote,
            syncStatus: "synced",
            remoteUpdatedAt: localNote.updatedAt,
          };
          await this.remote.upsert(synced);
          await this.store.saveNote(synced);
          pushed += 1;
        }
      } catch (err) {
        errors.push(describeError(err, localNote.id));
      }
    }

    try {
      const remoteNotes = await this.remote.fetchAll();
      const localNotes = await this.store.getAllNotes();
      const localIds = new Set(localNotes.map((n) => n.id));

      for (const remoteNote of remoteNotes) {
        if (!localIds.has(remoteNote.id)) {
          await this.store.saveNote({
            ...remoteNote,
            syncStatus: "synced",
            remoteUpdatedAt: remoteNote.updatedAt,
          });
          pulled += 1;
        }
      }
    } catch (err) {
      errors.push(describeError(err, "pull"));
    }

    return {
      startedAt,
      finishedAt: Date.now(),
      pushed,
      pulled,
      conflictsResolved,
      errors,
    };
  }
}

function describeError(err: unknown, context: string): string {
  const message = err instanceof Error ? err.message : String(err);
  return `${context}: ${message}`;
}
