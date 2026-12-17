import { bindingAttributes, type BindingAttributes } from "../lib/binding.ts";

export interface StatusProps extends BindingAttributes {
  label: string;
  message: string;
  tone?: "info" | "error";
  id?: string;
}

export function Status(props: StatusProps) {
  return (
    <output id={props.id} role="status" aria-label={props.label} aria-live="polite" aria-atomic="true"
      className={props.tone === "error" ? "text-sm text-destructive" : "text-sm text-muted-foreground"}
      {...bindingAttributes(props)}>
      {props.message}
    </output>
  );
}
