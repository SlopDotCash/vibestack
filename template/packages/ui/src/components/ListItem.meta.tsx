import type { ComponentMeta } from "vibestack/stories";
import type { ListItemProps } from "./ListItem.tsx";

export const meta: ComponentMeta<ListItemProps> = {
  checked: {
    sourceHash: "54139286908dd74a79922b347f4f624237004ede782f710a486aca2a3848a363",
    props: ["label", "pending"],
    slots: ["Checkbox", "text"],
    variants: ["pending", "confirmed"],
    accessibleName: "aria-label",
    event: "show local queue state",
    focus: "outside tab order, receives focus if all actions are revoked while editing",
    overrides: [],
    dependencies: ["../regions.tsx", "Checkbox.tsx", "../lib/binding.ts"],
    mandatory: ["Pending", "Confirmed"],
  },
  args: { label: "Task", pending: false, children: "Water plants" },
  examples: { Pending: { pending: true }, Confirmed: { pending: false } },
  decorator: (story) => <ul>{story()}</ul>,
};
