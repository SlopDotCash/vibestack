import { describe, expect, it } from "vitest";
import { findSecrets, redactStringSecrets } from "../../redact.ts";

const token = "pcsk_Ab3dEf6hIjKlMnOpQrS" + "tUvWxYz0123456789abcdEFGH";

describe("redact.ts pinecone token", () => {
  it("redacts and detects a Pinecone token by its known shape", () => {
    expect(redactStringSecrets(`value ${token} done`)).not.toContain(token);
    expect(findSecrets(token).map((match) => match.reason)).toContain("pinecone-token");
    expect(findSecrets(redactStringSecrets(token))).toEqual([]);
  });
});
