import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let _sql: NeonQueryFunction<false, false> | null = null;
let _schemaPromise: Promise<void> | null = null;

/**
 * Lazy Neon Postgres client — safe during Next.js static build evaluation.
 */
export function getSql(): NeonQueryFunction<false, false> {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not configured.");
  }
  if (!_sql) {
    _sql = neon(url);
  }
  return _sql;
}

/**
 * Creates the wishes table and index on first database access (idempotent).
 */
export async function ensureWishesTable(): Promise<void> {
  if (!_schemaPromise) {
    const sql = getSql();
    _schemaPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS wishes (
          id UUID PRIMARY KEY,
          name VARCHAR(40) NOT NULL,
          message VARCHAR(240) NOT NULL,
          tone VARCHAR(16) NOT NULL DEFAULT 'gold',
          hearts INTEGER NOT NULL DEFAULT 0 CHECK (hearts >= 0),
          delete_token_hash CHAR(64) NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS wishes_created_at_idx
        ON wishes (created_at DESC)
      `;
    })().catch((err) => {
      _schemaPromise = null;
      throw err;
    });
  }
  return _schemaPromise;
}
