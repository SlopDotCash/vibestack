import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "ntn_12345678901AbCdEfGhIjKlMnOpQrStUvWxYz0123456789";

describe("redact.ts notion token", () => {
  it("redacts and detects a Notion token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("notion-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
