import type { ComponentMeta } from "vibestack/stories";
import type { ErrorMessageProps } from "./ErrorMessage.tsx";

export const meta: ComponentMeta<ErrorMessageProps> = {
  checked: {
    sourceHash: "23ef1f890af8f68709f5e30defb0f7a9c5925f3fca7c917c0789f80c5badd449",
    props: ["label", "message"],
    slots: ["text"],
    variants: ["destructive"],
    accessibleName: "aria-label",
    event: "announce an error",
    focus: "outside tab order",
    overrides: [],
    dependencies: ["../regions.tsx", "Alert.tsx", "../lib/binding.ts"],
    mandatory: ["Failed"],
  },
  args: { label: "Reply failed", message: "No reply" },
  examples: { Failed: { message: "Try again" } },
};
