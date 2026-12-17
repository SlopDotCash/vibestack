import { memo, Profiler, type ProfilerOnRenderCallback, type ReactElement, useId, useSyncExternalStore } from "react";
import { Button } from "./components/Button.tsx";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./components/Dialog.tsx";
import { Form } from "./components/Form.tsx";
import { LabeledField } from "./components/LabeledField.tsx";
import { Status } from "./components/Status.tsx";

interface Binding {
  name: string;
  story: string;
  quint: string;
  requirement: string;
}

type Control = "Button" | "LabeledField" | "Form" | "Dialog" | "Status";

interface View {
  value: string;
  disabled: boolean;
  busy: boolean;
  retry: boolean;
  invalid: boolean;
  message: string;
}

interface Presenter {
  subscribe: (notify: () => void) => () => void;
  read: () => View;
  edit: (value: string) => void;
  submit: () => void;
}

export function checkedForm(bindings: Record<Control, Binding>, presenter: Presenter, details: string, retryLabel: string, onRender?: ProfilerOnRenderCallback) {
  const binding = (control: Control) => {
    const item = bindings[control];
    if (!item?.name.trim() || !item.quint.trim() || !item.story.trim() || !item.requirement.trim()) throw new Error("Missing binding for " + control);
    return { "data-story": item.story, "data-quint": item.quint };
  };
  const submit = binding("Button");
  const field = binding("LabeledField");
  const form = binding("Form");
  const dialog = binding("Dialog");
  const status = binding("Status");
  const observe = (name: Control, element: ReactElement) => onRender ? <Profiler id={name} onRender={onRender}>{element}</Profiler> : element;
  function useValue<K extends keyof View>(key: K) {
    const select = () => presenter.read()[key];
    return useSyncExternalStore(presenter.subscribe, select, select);
  }
  const Action = memo(function Action() {
    const busy = useValue("busy");
    const disabled = useValue("disabled");
    const retry = useValue("retry");
    return observe("Button", <Button {...submit} type="submit" loading={busy} disabled={disabled}>{retry ? retryLabel : bindings.Button.name}</Button>);
  });
  const Field = memo(function Field({ description }: { description: string }) {
    const value = useValue("value");
    const busy = useValue("busy");
    const retry = useValue("retry");
    const invalid = useValue("invalid");
    return observe("LabeledField", <LabeledField {...field} label={bindings.LabeledField.name} describedBy={description}
      value={value} onValue={presenter.edit} invalid={invalid} disabled={busy || retry} />);
  });
  const Help = memo(function Help() {
    return observe("Dialog", (
      <Dialog>
        <DialogTrigger asChild>
          <Button {...dialog} variant="outline">{bindings.Dialog.name}</Button>
        </DialogTrigger>
        <DialogContent {...dialog}>
          <DialogTitle>{bindings.Dialog.name}</DialogTitle>
          <p className="text-sm text-muted-foreground">{details}</p>
        </DialogContent>
      </Dialog>
    ));
  });
  const Announcement = memo(function Announcement({ id }: { id: string }) {
    const message = useValue("message");
    const invalid = useValue("invalid");
    return observe("Status", <Status {...status} id={id} label={bindings.Status.name} message={message} tone={invalid ? "error" : "info"} />);
  });
  return function CheckedForm(props: Record<string, never>) {
    const id = useId();
    const busy = useValue("busy");
    if (Object.keys(props).length) throw new Error("Checked form slots and styles are fixed");
    return observe("Form", (
      <Form {...form} label={bindings.Form.name} busy={busy} onSend={presenter.submit}>
        <Field description={id} />
        <Help />
        <Action />
        <Announcement id={id} />
      </Form>
    ));
  };
}
