import type { Database } from "./database";
import type { Folder } from "../types/models";

export class FoldersRepository {
  constructor(private readonly db: Database) {}

  getAll(): Folder[] {
    return this.db.getAllSync<Folder>("SELECT * FROM folders ORDER BY name ASC");
  }

  getById(id: string): Folder | null {
    return this.db.getFirstSync<Folder>("SELECT * FROM folders WHERE id = ?", [id]);
  }

  upsert(folder: Folder): void {
    this.db.runSync(
      `INSERT INTO folders (id, name, color, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET name = excluded.name, color = excluded.color, updatedAt = excluded.updatedAt`,
      [folder.id, folder.name, folder.color, folder.createdAt, folder.updatedAt]
    );
  }

  delete(id: string): void {
    this.db.runSync("DELETE FROM folders WHERE id = ?", [id]);
  }

  deleteAll(): void {
    this.db.runSync("DELETE FROM folders");
  }
}
