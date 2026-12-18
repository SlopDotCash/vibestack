import type { ComponentMeta } from "vibestack/stories";
import { Button } from "./Button.tsx";
import type { FormProps } from "./Form.tsx";

export const meta: ComponentMeta<FormProps> = {
  checked: {
    sourceHash: "13a646d502e63c87eefedc461f8f853f3566e6f6c3f5aa8e97523377fb0e6f50",
    props: ["label", "busy", "onSend"],
    slots: ["LabeledField", "Dialog", "Button", "Status"],
    variants: ["ready", "busy"],
    accessibleName: "aria-label",
    event: "submit",
    focus: "field, details, action",
    overrides: [],
    dependencies: ["../index.ts", "../lib/binding.ts", "../checked.tsx"],
    mandatory: ["Busy locked"],
  },
  args: { label: "Payment", children: <Button type="submit">Pay</Button> },
  examples: { "Busy locked": { busy: true, disabled: true, children: <Button type="submit" loading>Pay</Button> } },
};
