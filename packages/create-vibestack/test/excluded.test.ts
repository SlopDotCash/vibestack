import { describe, expect, test } from "vitest";
import { excludedEntry } from "../src/excluded.ts";

describe("excludedEntry", () => {
  test("excludes env files and the git directory whatever their case", () => {
    for (const name of [".env", ".ENV", ".Env.local", ".env.PRODUCTION", ".git", ".GIT", ".Git"]) {
      expect(excludedEntry(name), name).toBe(true);
    }
    for (const name of [".env.example", ".ENV.EXAMPLE", "src", "environment.ts"]) {
      expect(excludedEntry(name), name).toBe(false);
    }
  });
});
