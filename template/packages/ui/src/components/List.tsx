import type { ReactNode } from "react";
import { bindingAttributes, type BindingAttributes } from "../lib/binding.ts";

export interface ListProps extends BindingAttributes {
  label: string;
  children: ReactNode;
}

export function List(props: ListProps) {
  return (
    <ul role="list" aria-label={props.label} className="grid min-h-4 gap-2 text-foreground" {...bindingAttributes(props)}>
      {props.children}
    </ul>
  );
}
