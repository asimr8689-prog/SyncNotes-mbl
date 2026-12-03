import type { ConflictRecord, Note } from "../types/models";
import { generateId } from "./idGenerator";

export interface ConflictResolution {
  /** The note as it should be written back to local storage. */
  resolved: Note;
  /** A recoverable record of the losing version, or null if there was no conflict. */
  conflictRecord: ConflictRecord | null;
}

/**
 * Last-updated-wins conflict resolution.
 *
 * Both `local` and `remote` represent the same note id with diverging
 * edits. Whichever side has the later `updatedAt` wins and becomes the new
 * local record (marked synced); the other side is preserved verbatim in a
 * ConflictRecord so the user can recover it later from the Sync Center.
 *
 * Ties (identical updatedAt) favor the local copy, since the user is
 * looking at it right now - silently discarding what's on screen would be
 * more surprising than silently discarding an untouched remote copy.
 */
export function resolveConflict(
  local: Note,
  remote: Note,
  now: number = Date.now()
): ConflictResolution {
  const localWins = local.updatedAt >= remote.updatedAt;
  const winner = localWins ? local : remote;
  const loser = localWins ? remote : local;

  const resolved: Note = {
    ...winner,
    syncStatus: "synced",
    remoteUpdatedAt: winner.updatedAt,
  };

  const conflictRecord: ConflictRecord = {
    id: generateId("conflict"),
    noteId: local.id,
    reason: localWins ? "remote-overwritten" : "local-overwritten",
    losingVersion: loser,
    winningUpdatedAt: winner.updatedAt,
    losingUpdatedAt: loser.updatedAt,
    createdAt: now,
  };

  return { resolved, conflictRecord };
}

/**
 * Decides whether a local/remote pair of the same note id is in conflict
 * at all. Two records conflict when both have changed independently since
 * they last agreed - i.e. local is pending (has unsynced local edits) AND
 * the remote's updatedAt has moved past what local last saw as the
 * remote's state.
 */
export function isConflicting(local: Note, remote: Note): boolean {
  if (local.syncStatus !== "pending") return false;
  if (local.remoteUpdatedAt === null) return false;
  return remote.updatedAt > local.remoteUpdatedAt;
}
