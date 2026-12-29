import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "01234567-89ab-cdef-" + "0123-456789abcdef:fx";

describe("redact.ts deepl token", () => {
  it("redacts and detects DeepL API keys by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("deepl-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
