import { describe, expect, it } from "../../scripts/testShim";
import {
  validateFolderName,
  validateNoteInput,
  validateTagName,
  TITLE_MAX_LENGTH,
} from "../../src/utils/validation";

describe("validateNoteInput", () => {
  it("rejects a note with no title and no content", () => {
    const result = validateNoteInput({ title: "   ", content: "  " });
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it("accepts a note with only a title", () => {
    expect(validateNoteInput({ title: "Groceries", content: "" }).valid).toBe(true);
  });

  it("accepts a note with only content", () => {
    expect(validateNoteInput({ title: "", content: "Remember the milk" }).valid).toBe(true);
  });

  it("rejects a title over the max length", () => {
    const result = validateNoteInput({ title: "x".repeat(TITLE_MAX_LENGTH + 1), content: "" });
    expect(result.valid).toBe(false);
  });
});

describe("validateFolderName", () => {
  it("rejects an empty name", () => {
    expect(validateFolderName("   ").valid).toBe(false);
  });

  it("rejects a case-insensitive duplicate", () => {
    const result = validateFolderName("work", ["Work"]);
    expect(result.valid).toBe(false);
  });

  it("accepts a unique trimmed name", () => {
    expect(validateFolderName("  Personal  ", ["Work"]).valid).toBe(true);
  });
});

describe("validateTagName", () => {
  it("rejects a tag containing spaces", () => {
    expect(validateTagName("my tag").valid).toBe(false);
  });

  it("rejects a duplicate tag case-insensitively", () => {
    expect(validateTagName("Urgent", ["urgent"]).valid).toBe(false);
  });

  it("accepts a valid single-word tag", () => {
    expect(validateTagName("recipe-ideas", ["urgent"]).valid).toBe(true);
  });
});
