import type { ComponentMeta } from "vibestack/stories";
import type { LabeledFieldProps } from "./LabeledField.tsx";

export const meta: ComponentMeta<LabeledFieldProps> = {
  checked: {
    sourceHash: "15d04ea79e40069329c9a143a55c27bc25fc2331f4a057046717b619dbaa11c7",
    props: ["label", "value", "onValue", "invalid", "disabled"],
    slots: ["label", "input"],
    variants: ["valid", "invalid"],
    accessibleName: "associated label",
    event: "input",
    focus: "native textbox, Enter submits",
    overrides: [],
    dependencies: ["../lib/binding.ts", "../checked.tsx", "Input.tsx", "Label.tsx", "../lib/cn.ts"],
    mandatory: ["Invalid locked"],
  },
  args: { label: "Amount in cents", value: "5" },
  examples: { "Invalid locked": { value: "0", invalid: true, disabled: true } },
};
