import type { ComponentMeta } from "vibestack/stories";
import type { ProgressProps } from "./Progress.tsx";

export const meta: ComponentMeta<ProgressProps> = {
  checked: {
    sourceHash: "0ca53de2417541a0da63a1cf6e0d231a23b0569eadd42a1cbe89f19ab2d29473",
    props: ["value"],
    slots: ["indicator"],
    variants: ["unknown"],
    accessibleName: "aria-label",
    event: "indicate pending work",
    focus: "outside tab order",
    overrides: [],
    dependencies: ["../regions.tsx"],
    mandatory: ["Unknown"],
  },
  args: { value: 60, "aria-label": "Upload" },
  examples: { Empty: { value: 0 }, Done: { value: 100 }, Unknown: { value: null } },
};
