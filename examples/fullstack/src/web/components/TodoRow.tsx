// spec/client.md, "An edit the user makes is checked against what they see, numbered and queued"
import { memo, useCallback, useMemo, useRef, useState } from "react";
import { type Client, view } from "../../../gen/client.ts";
import { type Op, type Todo, opAllowed } from "../../../gen/todo.ts";
import { cn, focusRing } from "../lib/cn.ts";
import { Button } from "./Button.tsx";
import { Checkbox } from "./Checkbox.tsx";
import { Input } from "./Input.tsx";
import { ListItem } from "./ListItem.tsx";

export interface TodoRowProps {
  client?: Client;
  todos?: Todo[];
  todo: Todo;
  isPending?: boolean;
  canTick?: boolean;
  canRename?: boolean;
  canRemove?: boolean;
  onEdit: (edit: Op) => void;
}

/**
 * One to-do: tick it, rename it in place by its title, or remove it. Faint while the server has not answered an edit of it.
 * @model spec/client.md
 */
export const TodoRow = memo(function TodoRow({
  client,
  todos: providedTodos,
  isPending,
  canTick: providedCanTick,
  canRename: providedCanRename,
  canRemove: providedCanRemove,
  todo,
  onEdit,
}: TodoRowProps) {
  const { id, title, done } = todo;
  const [draft, setDraft] = useState<string>();
  const restoreFocus = useRef(false);
  const renameButtonRef = useCallback((node: HTMLButtonElement | null) => {
    if (node && restoreFocus.current) {
      restoreFocus.current = false;
      const row = node.closest("li");
      const target = node.disabled ? row?.querySelector<HTMLButtonElement>("button:enabled") ?? row : node;
      target?.focus();
    }
  }, []);
  const todos = useMemo(
    () => providedTodos ?? (client ? view(client) : [todo]),
    [providedTodos, client, todo],
  );
  const pending = isPending ?? (client ? client.pending.some((p) => p.op.id === id) : false);
  const renamed = draft?.trim() ?? "";
  const stop = (refocus = false) => {
    if (refocus) restoreFocus.current = true;
    setDraft(undefined);
  };
  const tick: Op = { tag: "SetDone", id, done: !done };
  const rename: Op = { tag: "Rename", id, title: renamed };
  const remove: Op = { tag: "Remove", id };
  const canTick = providedCanTick !== false && opAllowed(todos, tick);
  const canRenameCurrent = providedCanRename !== false && opAllowed(todos, { tag: "Rename", id, title });
  const canRemove = providedCanRemove !== false && opAllowed(todos, remove);
  const commitRename = (refocus = false) => {
    if (renamed !== title && canRenameCurrent && opAllowed(todos, rename)) onEdit(rename);
    stop(refocus);
  };
  return (
    <ListItem data-story='spec/client.md, "Story: Hear back from the server"' data-quint="receiveAck" label={`Task ${title}`} pending={pending}>
      <Checkbox data-story='spec/todo.md, "Story: Keep a shared list of things to do"' data-quint="edit" checked={done} disabled={!canTick} aria-label={`Mark ${title} ${done ? "not done" : "done"}`} onCheckedChange={() => onEdit(tick)} />
      {draft === undefined ? (
        <button data-story='spec/todo.md, "Story: Keep a shared list of things to do"' data-quint="edit" ref={renameButtonRef} type="button" disabled={!canRenameCurrent} aria-label={`Rename ${title}`} onClick={() => setDraft(title)} className={cn(focusRing, "min-w-0 flex-1 rounded-sm text-left wrap-anywhere", done && "text-muted-foreground line-through")}>
          {title}
        </button>
      ) : (
        <form
          className="min-w-0 flex-1"
          onSubmit={(event) => {
            event.preventDefault();
            commitRename(true);
          }}
        >
          <Input
            data-story='spec/todo.md, "Story: Keep a shared list of things to do"' data-quint="edit"
            autoFocus
            value={draft}
            onFocus={(event) => event.target.select()}
            aria-label={`New title of ${title}`}
            aria-invalid={!canRenameCurrent || !opAllowed(todos, rename)}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={() => commitRename(false)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                stop(true);
              }
            }}
          />
        </form>
      )}
      {pending && <span className="text-sm font-semibold text-warn">Pending</span>}
      <Button data-story='spec/todo.md, "Story: Keep a shared list of things to do"' data-quint="edit" variant="ghost" aria-label={`Remove ${title}`} disabled={!canRemove} onClick={() => onEdit(remove)}>
        ×
      </Button>
    </ListItem>
  );
});
