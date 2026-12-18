import type { ComponentMeta } from "vibestack/stories";
import type { CheckboxProps } from "./Checkbox.tsx";

export const meta: ComponentMeta<CheckboxProps> = {
  checked: {
    sourceHash: "8e537735187119ae276924bdb0d3b0837f79eaebb8a9d5ef17d1ab8278c88db0",
    props: ["checked", "disabled", "onCheckedChange"],
    slots: ["label"],
    variants: ["off", "on", "disabled"],
    accessibleName: "aria-label",
    event: "request a local change",
    focus: "native checkbox button, skipped while disabled",
    overrides: [],
    dependencies: ["../regions.tsx"],
    mandatory: ["Off", "On", "Off locked", "On locked"],
  },
  examples: { Off: { checked: false }, On: { checked: true }, "Off locked": { checked: false, disabled: true }, "On locked": { checked: true, disabled: true } },
  args: { "aria-label": "Gift wrap" },
};
