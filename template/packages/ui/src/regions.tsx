import { Alert } from "./components/Alert.tsx";
import { Card } from "./components/Card.tsx";
import { Checkbox } from "./components/Checkbox.tsx";
import { ErrorMessage } from "./components/ErrorMessage.tsx";
import { List } from "./components/List.tsx";
import { ListItem } from "./components/ListItem.tsx";
import { Progress } from "./components/Progress.tsx";

interface Binding {
  name: string;
  story: string;
  quint: string;
  requirement: string;
}

function exact(input: object, keys: string[]) {
  if (!input || Object.keys(input).length !== keys.length || keys.some((key) => !Object.hasOwn(input, key))) {
    throw new Error("Checked region expects only " + keys.join(", "));
  }
}

function text(value: string) {
  if (typeof value !== "string" || !value.trim()) throw new Error("Missing checked region text");
  return value;
}

function binding(item: Binding) {
  exact(item, ["story", "quint", "name", "requirement"]);
  text(item.requirement);
  return { "data-story": text(item.story), "data-quint": text(item.quint), "aria-label": text(item.name) };
}

interface Row {
  id: string;
  title: string;
  action: string;
  checked: boolean;
  pending: boolean;
  allowed: boolean;
}

export function checkedList(bindings: Record<"List" | "ListItem" | "Checkbox" | "Alert", Binding>, request: (id: string, checked: boolean) => void) {
  exact(bindings, ["List", "ListItem", "Checkbox", "Alert"]);
  const list = binding(bindings.List);
  const item = binding(bindings.ListItem);
  const checkbox = binding(bindings.Checkbox);
  const alert = binding(bindings.Alert);
  return function CheckedList(props: { rows: readonly Row[]; refusal: string | null }) {
    exact(props, ["rows", "refusal"]);
    const seen = new Set<string>();
    return (
      <>
        <List {...list} label={list["aria-label"]}>
          {props.rows.map((row) => {
            exact(row, ["id", "title", "action", "checked", "pending", "allowed"]);
            const { id, title, action, checked, pending, allowed } = row;
            if (seen.has(text(id)) || [checked, pending, allowed].some((value) => typeof value !== "boolean")) throw new Error("Invalid checked row");
            seen.add(id);
            return (
              <ListItem key={id} {...item} label={item["aria-label"] + " " + text(title)} pending={pending}>
                <Checkbox {...checkbox} aria-label={checkbox["aria-label"] + " " + text(action)} checked={checked} disabled={!allowed}
                  onCheckedChange={(value) => { if (allowed && typeof value === "boolean") request(id, value); }} />
                {title}
              </ListItem>
            );
          })}
        </List>
        {props.refusal !== null && <Alert {...alert} variant="warn">{text(props.refusal)}</Alert>}
      </>
    );
  };
}

type Reply = { state: "pending" } | { state: "failed" | "received"; message: string };

export function checkedReply(bindings: Record<"Card" | "Progress" | "ErrorMessage", Binding>) {
  exact(bindings, ["Card", "Progress", "ErrorMessage"]);
  const card = binding(bindings.Card);
  const progress = binding(bindings.Progress);
  const error = binding(bindings.ErrorMessage);
  return function CheckedReply(props: Reply) {
    exact(props, props.state === "pending" ? ["state"] : ["state", "message"]);
    if (!["pending", "failed", "received"].includes(props.state)) throw new Error("Invalid checked reply");
    return (
      <Card {...card} role="region">
        {props.state === "pending" ? <Progress {...progress} value={null} />
          : props.state === "failed" ? <ErrorMessage {...error} label={error["aria-label"]} message={text(props.message)} />
          : <p>{text(props.message)}</p>}
      </Card>
    );
  };
}
