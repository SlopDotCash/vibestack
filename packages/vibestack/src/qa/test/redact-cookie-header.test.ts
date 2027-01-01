import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

describe("redact cookie header strings", () => {
  it("redacts Cookie and Set-Cookie values in free text", () => {
    expect(
      redactStringSecrets("Cookie: session=abc123def456; theme=dark"),
    ).toBe("[REDACTED]");
    expect(
      redactStringSecrets("Set-Cookie: session=abc123; Path=/; HttpOnly"),
    ).toBe("[REDACTED]");
    expect(
      findSecrets({ note: "Cookie: session=abc123def456; theme=dark" }).map(
        (match) => match.reason,
      ),
    ).toEqual(["cookie-header-value"]);
    expect(redactStringSecrets("cookie: chocolate chip")).toBe("cookie: chocolate chip");
    expect(redactStringSecrets("theme is dark")).toBe("theme is dark");
  });
});
