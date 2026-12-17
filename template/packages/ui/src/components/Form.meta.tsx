import type { ComponentMeta } from "vibestack/stories";
import { Button } from "./Button.tsx";
import type { FormProps } from "./Form.tsx";

export const meta: ComponentMeta<FormProps> = {
  checked: {
    sourceHash: "b1a64644415f2f39e9ffb6cf523a950820a500c235a0a11c43f451817dea3624",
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
