import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "sntrys_eyJpYXQiOjE3MDAwMDAwMDB9_0123456789abcdefghijklmnopqrstuvwxyzABCDEFG";

describe("redact.ts sentry token", () => {
  it("redacts and detects a Sentry token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("sentry-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
