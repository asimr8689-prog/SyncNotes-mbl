import type { Database } from "./database";
import type { Settings } from "../types/models";

const DEFAULT_SETTINGS: Settings = {
  theme: "system",
  autoSyncEnabled: false,
  demoContentCleared: false,
};

export class SettingsRepository {
  constructor(private readonly db: Database) {}

  get(): Settings {
    const rows = this.db.getAllSync<{ key: string; value: string }>(
      "SELECT key, value FROM settings"
    );
    const stored: Record<string, string> = {};
    for (const row of rows) stored[row.key] = row.value;

    return {
      theme: (stored.theme as Settings["theme"]) ?? DEFAULT_SETTINGS.theme,
      autoSyncEnabled: stored.autoSyncEnabled
        ? stored.autoSyncEnabled === "true"
        : DEFAULT_SETTINGS.autoSyncEnabled,
      demoContentCleared: stored.demoContentCleared
        ? stored.demoContentCleared === "true"
        : DEFAULT_SETTINGS.demoContentCleared,
    };
  }

  set(partial: Partial<Settings>): Settings {
    const current = this.get();
    const next = { ...current, ...partial };

    for (const [key, value] of Object.entries(next)) {
      this.db.runSync(
        `INSERT INTO settings (key, value) VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
        [key, String(value)]
      );
    }
    return next;
  }

  getLastSyncAt(): number | null {
    const row = this.db.getFirstSync<{ value: string }>(
      "SELECT value FROM settings WHERE key = 'lastSyncAt'"
    );
    return row ? Number(row.value) : null;
  }

  setLastSyncAt(timestamp: number): void {
    this.db.runSync(
      `INSERT INTO settings (key, value) VALUES ('lastSyncAt', ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      [String(timestamp)]
    );
  }
}
