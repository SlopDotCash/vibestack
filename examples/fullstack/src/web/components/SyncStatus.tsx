// spec/client.md, "A tab can go offline and back online, and queue edits while offline"; spec/client.md, "A client can catch up after editing, and can be told of a refusal"
import { type Client, canGoOffline, canGoOnline } from "../../../gen/client.ts";
import { cn, focusRing } from "../lib/cn.ts";

export interface SyncStatusProps {
  client: Client;
  /** The user takes the tab online or offline. */
  onOnline: (online: boolean) => void;
}

/**
 * The tab's connection, a dot that is filled while online and switches it, beside the number of edits the server refused.
 * @model spec/client.md
 */
export function SyncStatus({ client, onOnline }: SyncStatusProps) {
  const { online, refusals } = client;
  const toggle = {
    type: "button",
    title: online ? "Online" : "Offline",
    "aria-label": "Online",
    "aria-pressed": online,
    disabled: !(online ? canGoOffline(client) : canGoOnline(client)),
    onClick: () => onOnline(!online),
    className: cn(focusRing, "grid size-9 place-items-center rounded-md"),
  } as const;
  return (
    <div className="flex items-center gap-2">
      {refusals > 0 && (
        <span data-story='spec/client.md, "Story: Hear back from the server"' data-quint="receiveRefusal" role="status" aria-label={`${refusals} ${refusals === 1 ? "edit" : "edits"} refused`} className="font-semibold text-warn">
          <span aria-hidden="true">⚠</span> {refusals}
        </span>
      )}
      {online ? (
        <button {...toggle} data-story='spec/client.md, "Story: Edit the list in the browser"' data-quint="goOffline">
          <span className="size-4 rounded-full border-2 border-ok bg-ok" />
        </button>
      ) : (
        <button {...toggle} data-story='spec/client.md, "Story: Edit the list in the browser"' data-quint="goOnline">
          <span className="size-4 rounded-full border-2 border-ok" />
        </button>
      )}
    </div>
  );
}
