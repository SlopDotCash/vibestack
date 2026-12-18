import type { ReactNode } from "react";
import { bindingAttributes, type BindingAttributes } from "../lib/binding.ts";

export interface ListItemProps extends BindingAttributes {
  label: string;
  pending: boolean;
  children: ReactNode;
}

export function ListItem(props: ListItemProps) {
  return (
    <li tabIndex={-1} aria-label={props.label} aria-busy={props.pending} className="flex items-center gap-2 border-b border-border py-2" {...bindingAttributes(props)}>
      {props.children}
    </li>
  );
}
