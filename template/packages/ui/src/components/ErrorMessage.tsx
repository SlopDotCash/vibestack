import { bindingAttributes, type BindingAttributes } from "../lib/binding.ts";
import { Alert } from "./Alert.tsx";

export interface ErrorMessageProps extends BindingAttributes {
  label: string;
  message: string;
}

export function ErrorMessage(props: ErrorMessageProps) {
  return (
    <Alert variant="destructive" aria-label={props.label} aria-atomic="true" {...bindingAttributes(props)}>
      {props.message}
    </Alert>
  );
}
