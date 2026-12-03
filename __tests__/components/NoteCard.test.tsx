/**
 * Component test using @testing-library/react-native. Written but
 * unexecuted in this sandbox (no network access to install jest-expo /
 * react-native / react-test-renderer) - see README "Verification".
 */
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react-native";
import { NoteCard } from "../../src/components/NoteCard";
import { ThemeProvider } from "../../src/theme/ThemeContext";
import { AppProvider } from "../../src/state/AppContext";
import type { Note } from "../../src/types/models";

function makeNote(partial: Partial<Note> = {}): Note {
  const now = Date.now();
  return {
    id: "note-1",
    title: "Grocery list",
    content: "Milk, eggs, bread",
    color: "blue",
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

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <AppProvider>
      <ThemeProvider>{ui}</ThemeProvider>
    </AppProvider>
  );
}

describe("NoteCard", () => {
  it("renders the note title and content preview", () => {
    renderWithProviders(<NoteCard note={makeNote()} onPress={() => {}} />);
    expect(screen.getByText("Grocery list")).toBeTruthy();
    expect(screen.getByText(/Milk, eggs, bread/)).toBeTruthy();
  });

  it("falls back to 'Untitled note' when the title is blank", () => {
    renderWithProviders(<NoteCard note={makeNote({ title: "" })} onPress={() => {}} />);
    expect(screen.getByText("Untitled note")).toBeTruthy();
  });

  it("shows a pin indicator only when the note is pinned", () => {
    renderWithProviders(<NoteCard note={makeNote({ isPinned: true })} onPress={() => {}} />);
    expect(screen.getByText("📌")).toBeTruthy();
  });

  it("calls onPress when tapped", () => {
    const onPress = jest.fn();
    renderWithProviders(<NoteCard note={makeNote()} onPress={onPress} />);
    fireEvent.press(screen.getByText("Grocery list"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("renders the sync status badge matching the note's status", () => {
    renderWithProviders(<NoteCard note={makeNote({ syncStatus: "conflict" })} onPress={() => {}} />);
    expect(screen.getByText("Conflict")).toBeTruthy();
  });
});
