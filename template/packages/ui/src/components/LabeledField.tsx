import { useId } from "react";
import { Input } from "./Input.tsx";
import { Label } from "./Label.tsx";

import { bindingAttributes, type BindingAttributes } from "../lib/binding.ts";

export interface LabeledFieldProps extends BindingAttributes {
  label: string;
  value: string;
  onValue: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
}

export function LabeledField(props: LabeledFieldProps) {
  const id = useId();
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{props.label}</Label>
      <Input id={id} inputMode="numeric" autoComplete="off" value={props.value} aria-describedby={props.describedBy}
        disabled={props.disabled} invalid={props.invalid} {...bindingAttributes(props)}
        onChange={(event) => props.onValue(event.currentTarget.value)} />
    </div>
  );
}
