import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts clinical-trial-participation", () => {
  it("treats clinical-trial-participation as secret", () => {
    const payload = {
      "clinical_trial_participation_record": "hunter2secretvalue",
      "research_study_participant_record": "hunter2secretvalue",
      "informed_consent_record": "hunter2secretvalue",
      "biobank_specimen_record": "hunter2secretvalue",
      "clinicalTrialParticipationRecord": "hunter2secretvalue",
      study_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["clinical_trial_participation_record"]).toBe("[REDACTED]");
    expect(scrubbed["research_study_participant_record"]).toBe("[REDACTED]");
    expect(scrubbed["informed_consent_record"]).toBe("[REDACTED]");
    expect(scrubbed["biobank_specimen_record"]).toBe("[REDACTED]");
    expect(scrubbed["clinicalTrialParticipationRecord"]).toBe("[REDACTED]");
    expect(scrubbed.study_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?clinical_trial_participation_record=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?clinical_trial_participation_record=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-clinical-trial-participation-record": "hunter2secretvalue" })["x-clinical-trial-participation-record"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
