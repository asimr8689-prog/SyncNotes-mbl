import type { NewNoteInput } from "../types/models";

export const TITLE_MAX_LENGTH = 120;
export const CONTENT_MAX_LENGTH = 20_000;
export const FOLDER_NAME_MAX_LENGTH = 60;
export const TAG_NAME_MAX_LENGTH = 30;

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

function ok(): ValidationResult {
  return { valid: true, errors: [] };
}

function fail(...errors: string[]): ValidationResult {
  return { valid: false, errors };
}

/**
 * A note may be saved as long as it has *some* content: either a
 * non-whitespace title or non-whitespace body text. Both empty is the one
 * thing we reject, matching the "don't lose a tap" expectation of a notes
 * app while still preventing fully blank rows.
 */
export function validateNoteInput(input: NewNoteInput): ValidationResult {
  const errors: string[] = [];
  const title = input.title ?? "";
  const content = input.content ?? "";

  if (title.trim().length === 0 && content.trim().length === 0) {
    errors.push("Add a title or some content before saving.");
  }
  if (title.length > TITLE_MAX_LENGTH) {
    errors.push(`Title must be ${TITLE_MAX_LENGTH} characters or fewer.`);
  }
  if (content.length > CONTENT_MAX_LENGTH) {
    errors.push(`Content must be ${CONTENT_MAX_LENGTH} characters or fewer.`);
  }

  return errors.length > 0 ? fail(...errors) : ok();
}

export function validateFolderName(
  name: string,
  existingNames: string[] = []
): ValidationResult {
  const trimmed = name.trim();
  const errors: string[] = [];

  if (trimmed.length === 0) {
    errors.push("Folder name can't be empty.");
  }
  if (trimmed.length > FOLDER_NAME_MAX_LENGTH) {
    errors.push(`Folder name must be ${FOLDER_NAME_MAX_LENGTH} characters or fewer.`);
  }
  if (
    trimmed.length > 0 &&
    existingNames.some((n) => n.trim().toLowerCase() === trimmed.toLowerCase())
  ) {
    errors.push("A folder with this name already exists.");
  }

  return errors.length > 0 ? fail(...errors) : ok();
}

export function validateTagName(
  name: string,
  existingNames: string[] = []
): ValidationResult {
  const trimmed = name.trim();
  const errors: string[] = [];

  if (trimmed.length === 0) {
    errors.push("Tag name can't be empty.");
  }
  if (trimmed.length > TAG_NAME_MAX_LENGTH) {
    errors.push(`Tag name must be ${TAG_NAME_MAX_LENGTH} characters or fewer.`);
  }
  if (/\s/.test(trimmed)) {
    errors.push("Tags can't contain spaces - try a single word or use-dashes.");
  }
  if (
    trimmed.length > 0 &&
    existingNames.some((n) => n.trim().toLowerCase() === trimmed.toLowerCase())
  ) {
    errors.push("This tag already exists.");
  }

  return errors.length > 0 ? fail(...errors) : ok();
}
