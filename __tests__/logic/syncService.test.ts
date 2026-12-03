import { describe, expect, it } from "../../scripts/testShim";
import { SyncService } from "../../src/services/syncService";
import { MockRemoteStore } from "../../src/services/mockRemoteStore";
import { InMemoryNoteStore } from "../testDoubles/InMemoryNoteStore";
import { makeNote } from "../testDoubles/noteFactory";

describe("SyncService.sync - pushing local changes", () => {
  it("pushes a pending note that has no remote counterpart yet", async () => {
    const pending = makeNote({ syncStatus: "pending", remoteUpdatedAt: null, title: "New note" });
    const store = new InMemoryNoteStore([pending]);
    const remote = new MockRemoteStore();
    const service = new SyncService(store, remote);

    const result = await service.sync();

    expect(result.pushed).toBe(1);
    expect(result.conflictsResolved).toBe(0);
    const stored = await store.getNote(pending.id);
    expect(stored?.syncStatus).toBe("synced");
    expect((await remote.fetchOne(pending.id))?.title).toBe("New note");
  });

  it("pushes a pending note whose remote copy has not changed since last seen", async () => {
    const pending = makeNote({ syncStatus: "pending", remoteUpdatedAt: 100, updatedAt: 500 });
    const store = new InMemoryNoteStore([pending]);
    const remote = new MockRemoteStore([{ ...pending, updatedAt: 100, syncStatus: "synced" }]);
    const service = new SyncService(store, remote);

    const result = await service.sync();

    expect(result.pushed).toBe(1);
    expect(result.conflictsResolved).toBe(0);
  });
});

describe("SyncService.sync - conflict handling", () => {
  it("resolves a genuine conflict with last-updated-wins and records the loser", async () => {
    const base = makeNote({ title: "Original", syncStatus: "pending", remoteUpdatedAt: 100, updatedAt: 200 });
    const store = new InMemoryNoteStore([{ ...base, title: "Local wins (newer)" }]);
    const remote = new MockRemoteStore([{ ...base, title: "Remote loses (older)", updatedAt: 150 }]);
    const service = new SyncService(store, remote);

    const result = await service.sync();

    expect(result.conflictsResolved).toBe(1);
    const stored = await store.getNote(base.id);
    expect(stored?.title).toBe("Local wins (newer)");
    expect(stored?.syncStatus).toBe("synced");

    const records = await store.getConflictRecords();
    expect(records).toHaveLength(1);
    expect(records[0]?.losingVersion.title).toBe("Remote loses (older)");
  });

  it("keeps the remote side when it changed more recently", async () => {
    const base = makeNote({ title: "Original", syncStatus: "pending", remoteUpdatedAt: 100, updatedAt: 150 });
    const store = new InMemoryNoteStore([{ ...base, title: "Local loses (older)" }]);
    const remote = new MockRemoteStore([{ ...base, title: "Remote wins (newer)", updatedAt: 900 }]);
    const service = new SyncService(store, remote);

    await service.sync();

    const stored = await store.getNote(base.id);
    expect(stored?.title).toBe("Remote wins (newer)");
  });
});

describe("SyncService.sync - pulling remote-only notes", () => {
  it("pulls down a note that exists remotely but not locally", async () => {
    const remoteOnly = makeNote({ title: "From another device", syncStatus: "synced" });
    const store = new InMemoryNoteStore([]);
    const remote = new MockRemoteStore([remoteOnly]);
    const service = new SyncService(store, remote);

    const result = await service.sync();

    expect(result.pulled).toBe(1);
    const stored = await store.getNote(remoteOnly.id);
    expect(stored?.title).toBe("From another device");
    expect(stored?.syncStatus).toBe("synced");
  });

  it("does not re-pull a note that already exists locally", async () => {
    const shared = makeNote({ syncStatus: "synced" });
    const store = new InMemoryNoteStore([shared]);
    const remote = new MockRemoteStore([shared]);
    const service = new SyncService(store, remote);

    const result = await service.sync();
    expect(result.pulled).toBe(0);
  });
});

describe("SyncService.sync - error handling", () => {
  it("records an error instead of throwing when the remote call fails", async () => {
    const pending = makeNote({ syncStatus: "pending", remoteUpdatedAt: null });
    const store = new InMemoryNoteStore([pending]);
    const remote = new MockRemoteStore();
    remote.simulateFailures(1);
    const service = new SyncService(store, remote);

    const result = await service.sync();

    expect(result.errors).toHaveLength(1);
    expect(result.pushed).toBe(0);
  });

  it("recovers on the next sync after a simulated failure clears", async () => {
    const pending = makeNote({ syncStatus: "pending", remoteUpdatedAt: null });
    const store = new InMemoryNoteStore([pending]);
    const remote = new MockRemoteStore();
    remote.simulateFailures(1);
    const service = new SyncService(store, remote);

    await service.sync(); // fails once
    const second = await service.sync();

    expect(second.errors).toHaveLength(0);
    expect(second.pushed).toBe(1);
  });
});

describe("SyncService.sync - idempotency", () => {
  it("running sync twice in a row with no new changes pushes/pulls nothing the second time", async () => {
    const note = makeNote({ syncStatus: "pending", remoteUpdatedAt: null });
    const store = new InMemoryNoteStore([note]);
    const remote = new MockRemoteStore();
    const service = new SyncService(store, remote);

    await service.sync();
    const second = await service.sync();

    expect(second.pushed).toBe(0);
    expect(second.pulled).toBe(0);
    expect(second.conflictsResolved).toBe(0);
  });
});
