import { describe, expect, it } from "vitest";
import { databaseHost, databaseName, databaseSchema, hasDatabaseLocation } from "@/lib/db/settings";

describe("database location from the environment", () => {
  it("reads the app's own names", () => {
    const env = { DATABASE_HOST: "a.database.windows.net", DATABASE_NAME: "db", DATABASE_SCHEMA: "clock_x" };
    expect([databaseHost(env), databaseName(env), databaseSchema(env)]).toEqual(["a.database.windows.net", "db", "clock_x"]);
    expect(hasDatabaseLocation(env)).toBe(true);
  });

  it("reads the software factory's SQL_* names", () => {
    const env = { SQL_HOST: "b.database.windows.net", SQL_DATABASE: "esl-shared", SQL_SCHEMA: "annual_clock" };
    expect([databaseHost(env), databaseName(env), databaseSchema(env)]).toEqual(["b.database.windows.net", "esl-shared", "annual_clock"]);
    expect(hasDatabaseLocation(env)).toBe(true);
  });

  it("prefers DATABASE_* over SQL_* when both are set", () => {
    const env = { DATABASE_HOST: "mine", SQL_HOST: "platform", DATABASE_NAME: "", SQL_DATABASE: "esl-shared" };
    expect(databaseHost(env)).toBe("mine");
    expect(databaseName(env)).toBe("esl-shared"); // an empty value does not hide the other name
  });

  it("defaults the schema to annual_clock and rejects unsafe names", () => {
    expect(databaseSchema({})).toBe("annual_clock");
    expect(() => databaseSchema({ SQL_SCHEMA: "x]; drop table y" })).toThrow(/Invalid database schema/);
  });

  it("needs a connection string or both host and name", () => {
    expect(hasDatabaseLocation({})).toBe(false);
    expect(hasDatabaseLocation({ SQL_HOST: "h" })).toBe(false);
    expect(hasDatabaseLocation({ DATABASE_URL: "Server=localhost" })).toBe(true);
  });
});
