import type { ComponentMeta } from "vibestack/stories";
import type { StatusProps } from "./Status.tsx";

export const meta: ComponentMeta<StatusProps> = {
  checked: {
    sourceHash: "53b06d353fd0a5042428d9e02b17c9f43bf10a5e45d1e81e7ee9ce8cc5eda584",
    props: ["label", "message", "tone"],
    slots: ["message"],
    variants: ["info", "error"],
    accessibleName: "aria-label",
    event: "polite live announcement",
    focus: "outside tab order",
    overrides: [],
    dependencies: ["../lib/binding.ts", "../checked.tsx"],
    mandatory: ["Refused"],
  },
  args: { label: "Payment status", message: "Ready" },
  examples: { Refused: { tone: "error", message: "Payment declined" } },
};
