/**
 * Where the database is, from the environment. Pure (no driver import) so it is unit-testable.
 *
 * Two spellings are accepted:
 * - `DATABASE_HOST` / `DATABASE_NAME` / `DATABASE_SCHEMA` — the app's own names (local, CI, runbook).
 * - `SQL_HOST` / `SQL_DATABASE` / `SQL_SCHEMA` — what ESL's software factory (EDP application
 *   skeleton) passes to the container from the data stack.
 * The app's own names win when both are set, so an operator can always override the platform.
 */
export const SCHEMA_PATTERN = /^[A-Za-z_][A-Za-z0-9_]{0,63}$/;
export const DEFAULT_SCHEMA = "annual_clock";

type Keys = "DATABASE_URL" | "DATABASE_HOST" | "DATABASE_NAME" | "DATABASE_SCHEMA" | "SQL_HOST" | "SQL_DATABASE" | "SQL_SCHEMA";
type Env = Partial<Record<Keys, string>> & Record<string, unknown>;

const pick = (...values: (string | undefined)[]) => values.find((v) => v !== undefined && v.trim() !== "")?.trim();

export function databaseHost(env: Env = process.env) {
  return pick(env.DATABASE_HOST, env.SQL_HOST);
}

export function databaseName(env: Env = process.env) {
  return pick(env.DATABASE_NAME, env.SQL_DATABASE);
}

export function databaseSchema(env: Env = process.env) {
  const s = pick(env.DATABASE_SCHEMA, env.SQL_SCHEMA) ?? DEFAULT_SCHEMA;
  if (!SCHEMA_PATTERN.test(s)) throw new Error(`Invalid database schema name: ${s}`);
  return s;
}

/** True when the app can find its database: a connection string, or a host and a database name. */
export function hasDatabaseLocation(env: Env = process.env) {
  return !!pick(env.DATABASE_URL) || (!!databaseHost(env) && !!databaseName(env));
}
