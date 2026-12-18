import type { ComponentMeta } from "vibestack/stories";
import { Button } from "./Button.tsx";
import { CardFooter, type CardProps, CardTitle } from "./Card.tsx";
import { ErrorMessage } from "./ErrorMessage.tsx";
import { Progress } from "./Progress.tsx";

export const meta: ComponentMeta<CardProps> = {
  checked: {
    sourceHash: "21debe9d01bb80e3327b30290c27a59db89a600be0c72830714d7589265d49c9",
    props: ["role"],
    slots: ["Progress", "ErrorMessage", "text"],
    variants: ["pending", "failed", "received"],
    accessibleName: "aria-label",
    event: "group reply",
    focus: "outside tab order",
    overrides: [],
    dependencies: ["../regions.tsx", "ErrorMessage.tsx", "Progress.tsx"],
    mandatory: ["Pending", "Failed", "Received"],
  },
  states: {
    Pending: { role: "region", "aria-label": "Reply", children: <Progress value={null} aria-label="Waiting for reply" /> },
    Failed: { role: "region", "aria-label": "Reply", children: <ErrorMessage label="Reply failed" message="No reply" /> },
    Received: { role: "region", "aria-label": "Reply", children: "Hello" },
  },
  args: {
    children: (
      <>
        <CardTitle>Order 1042</CardTitle>
        <Progress value={2} max={3} aria-label="Shipped" />
        <CardFooter>
          <Button>Track</Button>
        </CardFooter>
      </>
    ),
  },
  // `asChild` needs an element to become, which no type can supply.
  examples: { AsChild: { asChild: true, children: <a href="#order-1042"><CardTitle>Order 1042</CardTitle></a> } },
};
