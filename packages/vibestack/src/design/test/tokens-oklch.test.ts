import { expect, it } from "vitest";
import { parseTokens } from "../tokens.ts";

it("accepts oklch lightness and chroma written with a decimal zero", () => {
  const names = ["background", "foreground", "card", "card-foreground", "popover", "popover-foreground", "primary", "primary-foreground", "secondary", "secondary-foreground", "muted", "muted-foreground", "accent", "accent-foreground", "destructive", "destructive-foreground", "border", "input", "ring", "ok", "warn", "info"];
  const theme = Object.fromEntries(names.map((name) => [name, "oklch(1.0 0.0 0)"]));
  const tokens = parseTokens({ color: { light: theme, dark: theme }, radius: "1rem", font: { sans: "x", mono: "y" } });
  expect(tokens.color.light.background).toBe("oklch(1.0 0.0 0)");
});
