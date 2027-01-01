import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact inline secret params", () => {
  it("redacts csrf, otp, session and auth code params in free text and URLs", () => {
    expect(redactStringSecrets("callback ?csrf=abc123&next=/home")).toBe(
      "callback ?csrf=[REDACTED]&next=/home",
    );
    expect(redactStringSecrets("see #otp=123456")).toBe("see #otp=[REDACTED]");
    expect(redactStringSecrets("?auth_code=xyz789&theme=dark")).toBe(
      "?auth_code=[REDACTED]&theme=dark",
    );
    expect(redactUrl("https://example.com/cb?session=abc123def&theme=dark")).toBe(
      "https://example.com/cb?session=[REDACTED]&theme=dark",
    );
    expect(
      redactUrl("https://example.com/cb?verification_code=123456&theme=dark"),
    ).toBe("https://example.com/cb?verification_code=[REDACTED]&theme=dark");
    expect(findSecrets({ note: "?otp=123456" }).map((match) => match.reason)).toEqual([
      "unredacted-secret-query:otp",
    ]);
    expect(redactStringSecrets("?theme=dark&author=bob")).toBe("?theme=dark&author=bob");
  });
});
