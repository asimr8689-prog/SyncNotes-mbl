import { describe, expect, it } from "../../scripts/testShim";
import { isConflicting, resolveConflict } from "../../src/utils/conflict";
import { makeNote } from "../testDoubles/noteFactory";

describe("isConflicting", () => {
  it("is false when the local note has no unsynced edits", () => {
    const local = makeNote({ syncStatus: "synced", remoteUpdatedAt: 100 });
    const remote = makeNote({ ...local, updatedAt: 200 });
    expect(isConflicting(local, remote)).toBe(false);
  });

  it("is false when local is pending but has never synced (remoteUpdatedAt null)", () => {
    const local = makeNote({ syncStatus: "pending", remoteUpdatedAt: null });
    const remote = makeNote({ ...local, updatedAt: 999 });
    expect(isConflicting(local, remote)).toBe(false);
  });

  it("is true when remote moved past what local last saw", () => {
    const local = makeNote({ syncStatus: "pending", remoteUpdatedAt: 100, updatedAt: 150 });
    const remote = makeNote({ ...local, updatedAt: 300 });
    expect(isConflicting(local, remote)).toBe(true);
  });

  it("is false when remote has not changed since local last saw it", () => {
    const local = makeNote({ syncStatus: "pending", remoteUpdatedAt: 100, updatedAt: 150 });
    const remote = makeNote({ ...local, updatedAt: 100 });
    expect(isConflicting(local, remote)).toBe(false);
  });
});

describe("resolveConflict", () => {
  it("keeps the local version when local.updatedAt is later", () => {
    const local = makeNote({ title: "Local edit", updatedAt: 500 });
    const remote = makeNote({ ...local, title: "Remote edit", updatedAt: 200 });
    const { resolved, conflictRecord } = resolveConflict(local, remote);

    expect(resolved.title).toBe("Local edit");
    expect(resolved.syncStatus).toBe("synced");
    expect(conflictRecord?.reason).toBe("remote-overwritten");
    expect(conflictRecord?.losingVersion.title).toBe("Remote edit");
  });

  it("keeps the remote version when remote.updatedAt is later", () => {
    const local = makeNote({ title: "Local edit", updatedAt: 100 });
    const remote = makeNote({ ...local, title: "Remote edit", updatedAt: 400 });
    const { resolved, conflictRecord } = resolveConflict(local, remote);

    expect(resolved.title).toBe("Remote edit");
    expect(conflictRecord?.reason).toBe("local-overwritten");
    expect(conflictRecord?.losingVersion.title).toBe("Local edit");
  });

  it("favors local on an exact tie", () => {
    const local = makeNote({ title: "Local edit", updatedAt: 300 });
    const remote = makeNote({ ...local, title: "Remote edit", updatedAt: 300 });
    const { resolved } = resolveConflict(local, remote);
    expect(resolved.title).toBe("Local edit");
  });

  it("always produces a recoverable conflict record, never silently drops data", () => {
    const local = makeNote({ updatedAt: 1 });
    const remote = makeNote({ ...local, updatedAt: 2 });
    const { conflictRecord } = resolveConflict(local, remote);
    expect(conflictRecord).toBeTruthy();
  });
});
