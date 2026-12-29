import { expect, test } from "vitest";
import { cnFor } from "../src/lib/cn.ts";

const merge = cnFor({
  text: { body: "1rem" }, weight: { strong: "650" }, leading: { prose: "1.7" }, tracking: { caps: "0.08em" }, z: { overlay: "40" },
  rounded: { pill: "9999px" }, shadow: { card: "0 1px 2px" }, blur: { glass: "12px" }, animate: { blink: "blink 1s infinite" },
  dropShadow: { card: "0 1px 2px" }, motion: { duration: { fast: "100ms" }, ease: { standard: "ease" } },
  focus: { width: "3px", offset: "2px" }, safe: { top: "1px" },
});
const cases: [string[], string][] = [
  [["font-bold", "font-strong"], "font-strong"],
  [["z-10", "z-overlay"], "z-overlay"],
  [["leading-6", "leading-prose"], "leading-prose"],
  [["tracking-tight", "tracking-caps"], "tracking-caps"],
  [["rounded-md", "rounded-pill"], "rounded-pill"],
  [["blur-sm", "blur-glass"], "blur-glass"],
  [["animate-spin", "animate-blink"], "animate-blink"],
  [["text-sm", "text-body"], "text-body"],
  [["text-body", "text-primary"], "text-body text-primary"],
  [["shadow-card", "shadow-primary"], "shadow-card shadow-primary"],
  [["drop-shadow-sm", "drop-shadow-card"], "drop-shadow-card"],
  [["drop-shadow-card", "drop-shadow-primary"], "drop-shadow-card drop-shadow-primary"],
  [["duration-300", "duration-fast"], "duration-fast"],
  [["duration-fast", "duration-300"], "duration-300"],
  [["ease-in", "ease-standard"], "ease-standard"],
  [["outline-2", "outline-focus"], "outline-focus"],
  [["outline-offset-2", "outline-offset-focus"], "outline-offset-focus"],
  [["p-4", "p-safe-top"], "p-safe-top"],
  [["pt-safe-top", "pt-4"], "pt-4"],
];

test("a token of a scale replaces Tailwind's own class of that scale, and a size never replaces a color", () => {
  for (const [inputs, merged] of cases) expect(merge(...inputs), inputs.join(" ")).toBe(merged);
});

test("default shadow names keep the fast twMerge path and resolve conflicts", () => {
  const fast = cnFor({ shadow: { sm: "0 1px 2px", md: "0 4px 12px", lg: "0 12px 32px" } });
  expect(fast("shadow-sm", "shadow-lg")).toBe("shadow-lg");
  expect(fast("shadow-md", "shadow-primary")).toBe("shadow-md shadow-primary");
});
