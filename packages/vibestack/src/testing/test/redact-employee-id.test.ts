import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts employee-id", () => {
  it("treats employee-id as secret", () => {
    const payload = {
      "employee_id": "hunter2secretvalue",
      "employee_number": "hunter2secretvalue",
      "staff_id": "hunter2secretvalue",
      "worker_id": "hunter2secretvalue",
      "employeeId": "hunter2secretvalue",
      employee_department: "eng",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["employee_id"]).toBe("[REDACTED]");
    expect(scrubbed["employee_number"]).toBe("[REDACTED]");
    expect(scrubbed["staff_id"]).toBe("[REDACTED]");
    expect(scrubbed["worker_id"]).toBe("[REDACTED]");
    expect(scrubbed["employeeId"]).toBe("[REDACTED]");
    expect(scrubbed.employee_department).toBe("eng");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?employee_id=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?employee_id=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-employee-id": "hunter2secretvalue" })["x-employee-id"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
