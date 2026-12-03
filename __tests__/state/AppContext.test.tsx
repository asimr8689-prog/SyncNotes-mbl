/**
 * Integration tests for the AppProvider/useApp hook against a real (in-
 * memory) SQLite database, covering note CRUD, pin/archive, trash/restore
 * and folder/tag organization end-to-end through the same code path the
 * UI uses. Written but unexecuted in this sandbox - see README
 * "Verification".
 */
import React from "react";
import { renderHook, act, waitFor } from "@testing-library/react-native";
import { AppProvider, useApp } from "../../src/state/AppContext";

function wrapper({ children }: { children: React.ReactNode }) {
  return <AppProvider>{children}</AppProvider>;
}

describe("AppProvider / useApp", () => {
  it("hydrates with demo content on first launch", async () => {
    const { result } = renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.state.isReady).toBe(true));
    expect(result.current.state.notes.length).toBeGreaterThan(0);
  });

  it("creates a note as pending and it appears in state", async () => {
    const { result } = renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.state.isReady).toBe(true));

    let created: ReturnType<typeof result.current.createNote>;
    act(() => {
      created = result.current.createNote({ title: "New note", content: "Body" });
    });

    expect(result.current.state.notes.some((n) => n.id === created!.id)).toBe(true);
    expect(created!.syncStatus).toBe("pending");
  });

  it("toggles pin and archive flags", async () => {
    const { result } = renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.state.isReady).toBe(true));

    let created: ReturnType<typeof result.current.createNote>;
    act(() => {
      created = result.current.createNote({ title: "Pin me", content: "" });
    });
    act(() => result.current.togglePin(created!.id));
    expect(result.current.state.notes.find((n) => n.id === created!.id)?.isPinned).toBe(true);

    act(() => result.current.toggleArchive(created!.id));
    expect(result.current.state.notes.find((n) => n.id === created!.id)?.isArchived).toBe(true);
  });

  it("moves a note to trash and can restore it", async () => {
    const { result } = renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.state.isReady).toBe(true));

    let created: ReturnType<typeof result.current.createNote>;
    act(() => {
      created = result.current.createNote({ title: "Trash me", content: "" });
    });
    act(() => result.current.moveToTrash(created!.id));
    expect(result.current.state.notes.find((n) => n.id === created!.id)?.isDeleted).toBe(true);

    act(() => result.current.restoreFromTrash(created!.id));
    expect(result.current.state.notes.find((n) => n.id === created!.id)?.isDeleted).toBe(false);
  });

  it("creates a folder and assigns a note to it", async () => {
    const { result } = renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.state.isReady).toBe(true));

    let folder: ReturnType<typeof result.current.createFolder>;
    act(() => {
      folder = result.current.createFolder("Travel", "teal");
    });

    let note: ReturnType<typeof result.current.createNote>;
    act(() => {
      note = result.current.createNote({ title: "Packing list", content: "", folderId: folder!.id });
    });

    expect(result.current.state.notes.find((n) => n.id === note!.id)?.folderId).toBe(folder!.id);
  });

  it("deleting a folder unfiles its notes instead of deleting them", async () => {
    const { result } = renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.state.isReady).toBe(true));

    let folder: ReturnType<typeof result.current.createFolder>;
    act(() => {
      folder = result.current.createFolder("Temp", "red");
    });
    let note: ReturnType<typeof result.current.createNote>;
    act(() => {
      note = result.current.createNote({ title: "Stays", content: "", folderId: folder!.id });
    });

    act(() => result.current.deleteFolder(folder!.id));

    expect(result.current.state.folders.find((f) => f.id === folder!.id)).toBeUndefined();
    expect(result.current.state.notes.find((n) => n.id === note!.id)?.folderId).toBeNull();
  });

  it("clearDemoContent empties notes/folders/tags and sets the flag", async () => {
    const { result } = renderHook(() => useApp(), { wrapper });
    await waitFor(() => expect(result.current.state.isReady).toBe(true));

    act(() => result.current.clearDemoContent());

    expect(result.current.state.notes).toHaveLength(0);
    expect(result.current.state.settings.demoContentCleared).toBe(true);
  });
});
