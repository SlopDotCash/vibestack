import { expect, it } from "vitest";
import { formalSymbols } from "../../formal-english.ts";

it("reads a one-variant enumeration, and not an alias, as an enum", () => {
  expect(formalSymbols("type Role = | Shopper\n").enums.get("Role")).toEqual(["Shopper"]);
  expect(formalSymbols("type Role =\n  | Shopper\n").enums.get("Role")).toEqual(["Shopper"]);
  expect(formalSymbols("type Role = Shopper | Guest\n").enums.get("Role")).toEqual(["Shopper", "Guest"]);
  expect(formalSymbols("type Role = Shopper\n").enums.has("Role")).toBe(false);
});
