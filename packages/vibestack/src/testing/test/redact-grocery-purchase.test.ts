import { describe, expect, it } from "vitest";
import { findSecrets, redactHeaders, redactPayload, redactStringSecrets, redactUrl } from "../../redact.ts";

describe("redact.ts grocery-purchase", () => {
  it("treats grocery-purchase as secret", () => {
    const payload = {
      "grocery_purchase_history": "hunter2secretvalue",
      "food_delivery_order_history": "hunter2secretvalue",
      "meal_kit_order_record": "hunter2secretvalue",
      "restaurant_order_history": "hunter2secretvalue",
      "groceryPurchaseHistory": "hunter2secretvalue",
      store_name: "acme",
      author: "ada",
    };
    const scrubbed = redactPayload(payload);
    expect(scrubbed["grocery_purchase_history"]).toBe("[REDACTED]");
    expect(scrubbed["food_delivery_order_history"]).toBe("[REDACTED]");
    expect(scrubbed["meal_kit_order_record"]).toBe("[REDACTED]");
    expect(scrubbed["restaurant_order_history"]).toBe("[REDACTED]");
    expect(scrubbed["groceryPurchaseHistory"]).toBe("[REDACTED]");
    expect(scrubbed.store_name).toBe("acme");
    expect(scrubbed.author).toBe("ada");
    expect(redactUrl("https://x.test/cb?grocery_purchase_history=hunter2secretvalue&ok=1")).not.toContain("hunter2secretvalue");
    expect(redactStringSecrets("see ?grocery_purchase_history=hunter2secretvalue end")).not.toContain("hunter2secretvalue");
    expect(redactHeaders({ "x-grocery-purchase-history": "hunter2secretvalue" })["x-grocery-purchase-history"]).toBe("[REDACTED]");
    expect(findSecrets(payload).length).toBeGreaterThanOrEqual(5);
    expect(findSecrets(scrubbed)).toEqual([]);
  });
});
