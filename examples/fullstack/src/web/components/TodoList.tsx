// spec/client.md, "The user sees the queued edits applied over the confirmed copy, in order"
// spec/todo.md, "Story: Keep a shared list of things to do"
import { useMemo } from "react";
import { type Client, view } from "../../../gen/client.ts";
import type { Op, Todo } from "../../../gen/todo.ts";
import { TodoRow } from "./TodoRow.tsx";

export interface TodoListProps {
  /** The tab: what it shows, and what its rules allow. */
  client: Client;
  /** Precomputed view of `client` when already folded by a parent. */
  todos?: Todo[];
  /** Precomputed pending todo ids when already indexed by a parent. */
  pendingIds?: ReadonlySet<string>;
  /** An edit the user makes. */
  onEdit: (edit: Op) => void;
}

/**
 * The to-dos the user sees.
 * @model spec/client.md
 */
export function TodoList({ client, todos: providedTodos, pendingIds: providedPending, onEdit }: TodoListProps) {
  const todos = useMemo(() => providedTodos ?? view(client), [providedTodos, client]);
  const pendingIds = useMemo(
    () => providedPending ?? new Set(client.pending.map((p) => p.op.id)),
    [providedPending, client.pending],
  );
  const liveTodos = useMemo(() => todos.filter((todo) => !todo.deleted), [todos]);
  return (
    <ul data-story='spec/client.md, "Story: Edit the list in the browser"' data-quint="visible">
      {liveTodos.map((todo) => (
        <TodoRow
          key={todo.id}
          isPending={pendingIds.has(todo.id)}
          todo={todo}
          canTick
          canRename={todo.title !== ""}
          canRemove
          onEdit={onEdit}
        />
      ))}
    </ul>
  );
}
