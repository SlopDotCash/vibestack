import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact age secret keys", () => {
  it("redacts a full age secret key and keeps the public recipient", () => {
    expect(redactStringSecrets("identity AGE-SECRET-KEY-1QQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ end")).toBe("identity [REDACTED] end");
    expect(findSecrets({ note: "AGE-SECRET-KEY-1QQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ" })).toEqual([
      { path: "$.note", reason: "age-secret-key" },
    ]);
    expect(redactStringSecrets("recipient age1qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq")).toBe("recipient age1qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq");
    expect(redactStringSecrets("AGE-SECRET-KEY-1QQQ truncated")).toBe(
      "AGE-SECRET-KEY-1QQQ truncated",
    );
    expect(redactStringSecrets("theme=dark")).toBe("theme=dark");
  });
});
