import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts insurance-claim", () => {
  it("treats insurance-claim as secret", () => {
    const payload = {
      "insurance_claim_number": "hunter2secretvalue",
      "claim_history": "hunter2secretvalue",
      "claim_amount": "hunter2secretvalue",
      "claim_adjuster_notes": "hunter2secretvalue",
      "insuranceClaimNumber": "hunter2secretvalue",
      claim_type: "auto",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["insurance_claim_number"]).toBe("[REDACTED]");
    expect(scrubbed["claim_history"]).toBe("[REDACTED]");
    expect(scrubbed["claim_amount"]).toBe("[REDACTED]");
    expect(scrubbed["claim_adjuster_notes"]).toBe("[REDACTED]");
    expect(scrubbed["insuranceClaimNumber"]).toBe("[REDACTED]");
    expect(scrubbed.claim_type).toBe("auto");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?insurance_claim_number=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?insurance_claim_number=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-insurance-claim-number": "hunter2secretvalue" })["x-insurance-claim-number"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
