import type { ReactNode } from "react";

import { bindingAttributes, type BindingAttributes } from "../lib/binding.ts";

export interface FormProps extends BindingAttributes {
  label: string;
  busy?: boolean;
  disabled?: boolean;
  onSend: () => void;
  children: ReactNode;
}

export function Form(props: FormProps) {
  return (
    <form className="grid gap-4" aria-label={props.label} aria-busy={props.busy} aria-disabled={props.disabled}
      {...bindingAttributes(props)}
      onSubmit={(event) => {
        event.preventDefault();
        if (!props.busy && !props.disabled) props.onSend();
      }}>
      {props.children}
    </form>
  );
}
