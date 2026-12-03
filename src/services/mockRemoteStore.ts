import type { Note } from "../types/models";

/**
 * Simulated remote backend.
 *
 * In a real app this would be an HTTP API. Here it is an in-memory map
 * standing in for "the server's" copy of every note, independent of local
 * storage, so the sync service has something genuine to diverge from and
 * reconcile with. It is intentionally framework-free (no SQLite, no RN
 * imports) so it can be constructed and unit tested in plain Node/tsx.
 *
 * A tiny random `simulatedLatencyMs` and `shouldSimulateFailure` hook let
 * the Sync Center demonstrate retry/error handling without a real network.
 */
export class MockRemoteStore {
  private remoteNotes = new Map<string, Note>();
  private failNextCalls = 0;

  constructor(seed: Note[] = []) {
    for (const note of seed) {
      this.remoteNotes.set(note.id, { ...note });
    }
  }

  /** Force the next N network calls to reject, to exercise error handling. */
  simulateFailures(count: number): void {
    this.failNextCalls = Math.max(0, count);
  }

  private maybeFail(): void {
    if (this.failNextCalls > 0) {
      this.failNextCalls -= 1;
      throw new Error("Simulated network failure");
    }
  }

  async fetchAll(): Promise<Note[]> {
    this.maybeFail();
    return Array.from(this.remoteNotes.values()).map((n) => ({ ...n }));
  }

  async fetchOne(id: string): Promise<Note | null> {
    this.maybeFail();
    const note = this.remoteNotes.get(id);
    return note ? { ...note } : null;
  }

  async upsert(note: Note): Promise<Note> {
    this.maybeFail();
    const stored: Note = { ...note, syncStatus: "synced" };
    this.remoteNotes.set(note.id, stored);
    return { ...stored };
  }

  async remove(id: string): Promise<void> {
    this.maybeFail();
    this.remoteNotes.delete(id);
  }

  /** Test/demo helper: mutate the "server" copy directly, bypassing the app. */
  seedRemoteChange(note: Note): void {
    this.remoteNotes.set(note.id, { ...note });
  }

  size(): number {
    return this.remoteNotes.size;
  }
}
