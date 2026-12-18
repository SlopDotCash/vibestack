import type { ComponentMeta } from "vibestack/stories";
import type { ListProps } from "./List.tsx";

export const meta: ComponentMeta<ListProps> = {
  checked: {
    sourceHash: "fb01896852e0bf97f047dffcdde7c4c67dc1404b2bf910c7394dfe82fe66a969",
    props: ["label"],
    slots: ["ListItem"],
    variants: ["empty", "populated"],
    accessibleName: "aria-label",
    event: "show current items",
    focus: "outside tab order",
    overrides: [],
    dependencies: ["../regions.tsx", "ListItem.tsx", "../lib/binding.ts"],
    mandatory: ["Empty", "Populated"],
  },
  args: { label: "Things to do", children: <li>Water plants</li> },
  examples: { Empty: { children: null }, Populated: { children: <li>Walk dog</li> } },
};
