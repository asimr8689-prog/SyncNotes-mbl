import * as SQLite from "expo-sqlite";

/**
 * Schema version for the `PRAGMA user_version` migration gate below. Bump
 * this and add a branch in `migrate()` whenever the schema changes -
 * never rewrite an earlier migration once it has shipped.
 */
export const SCHEMA_VERSION = 1;

export type Database = SQLite.SQLiteDatabase;

let dbInstance: Database | null = null;

export function getDatabase(): Database {
  if (!dbInstance) {
    dbInstance = SQLite.openDatabaseSync("syncnotes.db");
    migrate(dbInstance);
  }
  return dbInstance;
}

/** Test/dev helper to force a fresh in-memory database. */
export function openTestDatabase(): Database {
  const db = SQLite.openDatabaseSync(":memory:");
  migrate(db);
  return db;
}

function migrate(db: Database): void {
  const result = db.getFirstSync<{ user_version: number }>("PRAGMA user_version");
  const currentVersion = result?.user_version ?? 0;

  if (currentVersion < 1) {
    db.execSync(`
      CREATE TABLE IF NOT EXISTS folders (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        color TEXT NOT NULL,
        createdAt INTEGER NOT NULL,
        updatedAt INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS tags (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL UNIQUE,
        createdAt INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS notes (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        color TEXT,
        folderId TEXT,
        isPinned INTEGER NOT NULL DEFAULT 0,
        isArchived INTEGER NOT NULL DEFAULT 0,
        isDeleted INTEGER NOT NULL DEFAULT 0,
        createdAt INTEGER NOT NULL,
        updatedAt INTEGER NOT NULL,
        deletedAt INTEGER,
        syncStatus TEXT NOT NULL DEFAULT 'pending',
        remoteUpdatedAt INTEGER,
        FOREIGN KEY (folderId) REFERENCES folders(id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS note_tags (
        noteId TEXT NOT NULL,
        tagId TEXT NOT NULL,
        PRIMARY KEY (noteId, tagId),
        FOREIGN KEY (noteId) REFERENCES notes(id) ON DELETE CASCADE,
        FOREIGN KEY (tagId) REFERENCES tags(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS conflict_records (
        id TEXT PRIMARY KEY NOT NULL,
        noteId TEXT NOT NULL,
        reason TEXT NOT NULL,
        losingVersionJson TEXT NOT NULL,
        winningUpdatedAt INTEGER NOT NULL,
        losingUpdatedAt INTEGER NOT NULL,
        createdAt INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_notes_folder ON notes(folderId);
      CREATE INDEX IF NOT EXISTS idx_notes_sync_status ON notes(syncStatus);
      CREATE INDEX IF NOT EXISTS idx_note_tags_tag ON note_tags(tagId);
    `);
    db.execSync(`PRAGMA user_version = ${SCHEMA_VERSION}`);
  }

  // Future migrations append here, e.g.:
  // if (currentVersion < 2) { db.execSync("ALTER TABLE notes ADD COLUMN ..."); db.execSync("PRAGMA user_version = 2"); }
}
