import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import type { Op } from "../gen/todo.ts";
import { TodoRow } from "../src/web/components/TodoRow.tsx";

const root = createRoot(document.body.appendChild(document.createElement("ul")));
const todo = { id: "one", title: "Milk", done: false, deleted: false };
export const edits: Op[] = [];
const onEdit = (edit: Op) => edits.push(edit);

export function render(canRename = true, canTick = true, canRemove = true) {
  flushSync(() => root.render(<TodoRow todo={todo} onEdit={onEdit} canRename={canRename} canTick={canTick} canRemove={canRemove} />));
}
