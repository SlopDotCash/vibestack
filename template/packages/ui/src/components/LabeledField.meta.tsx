import type { ComponentMeta } from "vibestack/stories";
import type { LabeledFieldProps } from "./LabeledField.tsx";

export const meta: ComponentMeta<LabeledFieldProps> = {
  checked: {
    sourceHash: "37401b0ff4144b3b50f79951484794da5b55ef6c7e42b98d10ab240a52060dda",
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
