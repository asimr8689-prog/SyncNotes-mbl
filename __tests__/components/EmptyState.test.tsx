/**
 * Written but unexecuted in this sandbox - see README "Verification".
 */
import React from "react";
import { render, screen } from "@testing-library/react-native";
import { EmptyState } from "../../src/components/EmptyState";
import { ThemeProvider } from "../../src/theme/ThemeContext";
import { AppProvider } from "../../src/state/AppContext";

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <AppProvider>
      <ThemeProvider>{ui}</ThemeProvider>
    </AppProvider>
  );
}

describe("EmptyState", () => {
  it("renders the title", () => {
    renderWithProviders(<EmptyState title="No notes yet" />);
    expect(screen.getByText("No notes yet")).toBeTruthy();
  });

  it("renders an optional message when provided", () => {
    renderWithProviders(<EmptyState title="Empty" message="Try adding one" />);
    expect(screen.getByText("Try adding one")).toBeTruthy();
  });

  it("omits the message paragraph when none is given", () => {
    renderWithProviders(<EmptyState title="Empty" />);
    expect(screen.queryByText("Try adding one")).toBeNull();
  });
});
