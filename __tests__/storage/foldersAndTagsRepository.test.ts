/**
 * Jest + expo-sqlite tests for FoldersRepository and TagsRepository.
 * Status: written but unexecuted in this sandbox - see
 * notesRepository.test.ts and README "Verification" for why.
 */
import { openTestDatabase } from "../../src/storage/database";
import { FoldersRepository } from "../../src/storage/foldersRepository";
import { TagsRepository } from "../../src/storage/tagsRepository";
import type { Database } from "../../src/storage/database";

describe("FoldersRepository", () => {
  let db: Database;
  let repo: FoldersRepository;

  beforeEach(() => {
    db = openTestDatabase();
    repo = new FoldersRepository(db);
  });

  it("creates a folder and lists it alphabetically", () => {
    repo.upsert({ id: "1", name: "Work", color: "blue", createdAt: 1, updatedAt: 1 });
    repo.upsert({ id: "2", name: "Archive", color: "green", createdAt: 2, updatedAt: 2 });
    expect(repo.getAll().map((f) => f.name)).toEqual(["Archive", "Work"]);
  });

  it("renames a folder via upsert on the same id", () => {
    repo.upsert({ id: "1", name: "Old name", color: "blue", createdAt: 1, updatedAt: 1 });
    repo.upsert({ id: "1", name: "New name", color: "blue", createdAt: 1, updatedAt: 2 });
    expect(repo.getById("1")?.name).toBe("New name");
    expect(repo.getAll()).toHaveLength(1);
  });

  it("deletes a folder", () => {
    repo.upsert({ id: "1", name: "Temp", color: "red", createdAt: 1, updatedAt: 1 });
    repo.delete("1");
    expect(repo.getById("1")).toBeNull();
  });
});

describe("TagsRepository", () => {
  let repo: TagsRepository;

  beforeEach(() => {
    repo = new TagsRepository(openTestDatabase());
  });

  it("creates and lists tags alphabetically", () => {
    repo.upsert({ id: "1", name: "zebra", createdAt: 1 });
    repo.upsert({ id: "2", name: "apple", createdAt: 2 });
    expect(repo.getAll().map((t) => t.name)).toEqual(["apple", "zebra"]);
  });

  it("deletes a tag", () => {
    repo.upsert({ id: "1", name: "temp", createdAt: 1 });
    repo.delete("1");
    expect(repo.getById("1")).toBeNull();
  });
});
