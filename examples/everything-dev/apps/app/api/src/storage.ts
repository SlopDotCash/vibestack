// spec/counter/index.md, "Story: Manage verified plugin counter"
import { PGlite } from "@electric-sql/pglite";
import { Effect } from "effect";

export interface PluginStateStore {
  readonly readRaw: (key: string) => Effect.Effect<string | undefined>;
  readonly writeRaw: (key: string, serialized: string) => Effect.Effect<void>;
  readonly deleteRaw?: (key: string) => Effect.Effect<void>;
}

export interface PgliteStateStore extends PluginStateStore {
  readonly db: PGlite;
  readonly ready: Promise<void>;
  readonly close: () => Promise<void>;
}

const CREATE_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS machine_state (
    key TEXT PRIMARY KEY,
    payload TEXT NOT NULL
  )
`;

export function createPgliteStateStore(dataDir?: string): PgliteStateStore {
  const db = dataDir ? new PGlite(dataDir) : new PGlite();
  const ready = db.exec(CREATE_TABLE_SQL).then(() => undefined);

  return {
    db,
    ready,
    readRaw: (key) =>
      Effect.promise(async () => {
        await ready;
        const result = await db.query<{ readonly payload: string }>(
          "SELECT payload FROM machine_state WHERE key = $1",
          [key],
        );
        return result.rows[0]?.payload;
      }),
    writeRaw: (key, serialized) =>
      Effect.promise(async () => {
        await ready;
        await db.query(
          "INSERT INTO machine_state (key, payload) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET payload = EXCLUDED.payload",
          [key, serialized],
        );
      }),
    deleteRaw: (key) =>
      Effect.promise(async () => {
        await ready;
        await db.query("DELETE FROM machine_state WHERE key = $1", [key]);
      }),
    close: () => db.close(),
  };
}
