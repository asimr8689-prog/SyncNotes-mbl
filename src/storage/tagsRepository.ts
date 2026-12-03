import type { Database } from "./database";
import type { Tag } from "../types/models";

export class TagsRepository {
  constructor(private readonly db: Database) {}

  getAll(): Tag[] {
    return this.db.getAllSync<Tag>("SELECT * FROM tags ORDER BY name ASC");
  }

  getById(id: string): Tag | null {
    return this.db.getFirstSync<Tag>("SELECT * FROM tags WHERE id = ?", [id]);
  }

  upsert(tag: Tag): void {
    this.db.runSync(
      `INSERT INTO tags (id, name, createdAt) VALUES (?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET name = excluded.name`,
      [tag.id, tag.name, tag.createdAt]
    );
  }

  delete(id: string): void {
    this.db.runSync("DELETE FROM tags WHERE id = ?", [id]);
  }

  deleteAll(): void {
    this.db.runSync("DELETE FROM tags");
  }
}
