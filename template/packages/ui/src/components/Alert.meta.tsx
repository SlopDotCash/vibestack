import type { ComponentMeta } from "vibestack/stories";
import type { AlertProps } from "./Alert.tsx";

export const meta: ComponentMeta<AlertProps> = {
  checked: {
    sourceHash: "6f21c5b0a6f97344be487268613aee671e67b15785a93c11df78394905d0843f",
    props: ["variant"],
    slots: ["text"],
    variants: ["warn", "info"],
    accessibleName: "aria-label",
    event: "announce a refusal",
    focus: "outside tab order",
    overrides: [],
    dependencies: ["../regions.tsx"],
    mandatory: ["Refused", "Refusal status"],
  },
  args: { "aria-label": "Sync", children: "Change refused" },
  examples: { Refused: { variant: "warn" }, "Refusal status": { variant: "info", children: "1 edit refused." } },
};
