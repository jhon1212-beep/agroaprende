import { Pool, type QueryResultRow } from "pg";

type G = typeof globalThis & { _agroPool?: Pool; _agroSchema?: Promise<void> };
const g = globalThis as G;

function sslFor(cs: string) {
  if (/sslmode=/i.test(cs)) return undefined; // la propia URL decide
  try {
    const host = new URL(cs).hostname;
    // localhost o hosts internos (p. ej. Render "dpg-xxxx-a") no usan SSL
    if (host === "localhost" || host === "127.0.0.1" || !host.includes(".")) return undefined;
  } catch {
    return undefined;
  }
  return { rejectUnauthorized: false };
}

export function getPool() {
  if (!g._agroPool) {
    const cs = process.env.DATABASE_URL;
    if (!cs) throw new Error("Falta la variable de entorno DATABASE_URL");
    g._agroPool = new Pool({ connectionString: cs, ssl: sslFor(cs), max: 5, idleTimeoutMillis: 10_000 });
  }
  return g._agroPool;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE,
  email TEXT UNIQUE NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen TIMESTAMPTZ,
  last_beat TIMESTAMPTZ
);
CREATE SEQUENCE IF NOT EXISTS user_code_seq;
CREATE TABLE IF NOT EXISTS usage_daily (
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day DATE NOT NULL,
  seconds INT NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);
CREATE TABLE IF NOT EXISTS capsule_progress (
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  capsule_id TEXT NOT NULL,
  lesson_done BOOLEAN NOT NULL DEFAULT false,
  attempts INT NOT NULL DEFAULT 0,
  best_pct INT,
  last_pct INT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, capsule_id)
);
CREATE TABLE IF NOT EXISTS practice_sets (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  capsule_id TEXT NOT NULL,
  source TEXT NOT NULL,
  questions JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS attempts (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  capsule_id TEXT NOT NULL,
  module_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  correct INT NOT NULL,
  total INT NOT NULL,
  pct INT NOT NULL,
  answers JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS attempts_user_idx ON attempts(user_id, created_at DESC);
CREATE TABLE IF NOT EXISTS tutor_messages (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS tutor_user_idx ON tutor_messages(user_id, created_at);
`;

export function ensureSchema() {
  if (!g._agroSchema) {
    g._agroSchema = getPool()
      .query(SCHEMA)
      .then(() => undefined)
      .catch((e) => {
        g._agroSchema = undefined;
        throw e;
      });
  }
  return g._agroSchema;
}

export async function q<T extends QueryResultRow = QueryResultRow>(text: string, params: unknown[] = []) {
  await ensureSchema();
  const r = await getPool().query<T>(text, params);
  return r.rows;
}

// Día calendario en hora de Perú
export const TODAY = `(now() AT TIME ZONE 'America/Lima')::date`;
