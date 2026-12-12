// spec/counter/index.md, "Story: Manage verified plugin counter"
import { useSyncExternalStore } from "react";
import * as counter from "../../api/gen/counter.ts";

type DemoRole = Lowercase<counter.Role>;

const endpoints = {
  increment: counter.incrementEndpoint,
  decrement: counter.decrementEndpoint,
  reset: counter.resetEndpoint,
} satisfies { [K in counter.Event["type"]]: { readonly does: K } };

interface StoreSnapshot {
  readonly role: DemoRole;
  readonly state: counter.State;
  readonly pending: boolean;
  readonly error: string | null;
}

const listeners = new Set<() => void>();
let initialized = false;
let snapshot: StoreSnapshot = {
  role: "member",
  state: counter.initial,
  pending: false,
  error: null,
};

function publish(next: StoreSnapshot): void {
  snapshot = next;
  for (const listener of listeners) {
    listener();
  }
}

async function callRpc(role: DemoRole, event?: counter.Event): Promise<void> {
  const { procedure } = event ? endpoints[event.type] : counter.getEndpoint;
  publish({ ...snapshot, pending: true });
  try {
    const response = await fetch(`/rpc/${procedure}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-demo-role": role,
      },
      body: event && event.type !== "reset" ? JSON.stringify(event) : undefined,
    });
    const parsed: unknown = await response.json();
    if (!parsed || typeof parsed !== "object" || !("ok" in parsed) || typeof parsed.ok !== "boolean") {
      throw new Error("Invalid RPC response");
    }
    const state = "state" in parsed ? counter.parseState(parsed.state) : undefined;
    if (parsed.ok && !state) throw new Error("Invalid counter state");
    const error = "error" in parsed ? parsed.error : undefined;
    const refusal = error && typeof error === "object" && "code" in error && typeof error.code === "string"
      && "message" in error && typeof error.message === "string" ? `${error.code}: ${error.message}` : "Operation refused.";
    publish({
      ...snapshot,
      state: state ?? snapshot.state,
      pending: false,
      error: parsed.ok ? null : refusal,
    });
  } catch {
    publish({
      ...snapshot,
      pending: false,
      error: "Unable to reach the verified plugin API.",
    });
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (!initialized) {
    initialized = true;
    void callRpc(snapshot.role);
  }
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): StoreSnapshot {
  return snapshot;
}

function selectRole(role: DemoRole): void {
  publish({ ...snapshot, role, error: null });
}

const ROLES: readonly { readonly id: DemoRole; readonly label: counter.Role }[] = [
  { id: "anonymous", label: "Anonymous" },
  { id: "member", label: "Member" },
  { id: "admin", label: "Admin" },
];

/** @model spec/counter/index.md */
export function App() {
  const { role, state, pending, error } = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  return (
    <main data-story='spec/counter/index.md, "Story: Manage verified plugin counter"' data-quint="increment" className="counter-shell" aria-label="Everything.dev Verified Counter">
      <header className="counter-header">
        <p className="counter-eyebrow">everything.dev verified plugin</p>
        <h1>Verified Counter</h1>
      </header>

      <section className="counter-metrics" aria-label="Counter State">
        <div className="metric-card">
          <span className="metric-label">Value</span>
          <output data-story='spec/counter/index.md, "Story: Manage verified plugin counter"' data-quint="alwaysNonNegative" className="metric-value" aria-label="Counter Value" data-testid="counter-value">
            {state.value}
          </output>
        </div>
        <div className="metric-card">
          <span className="metric-label">Total Updates</span>
          <output data-story='spec/counter/index.md, "Story: Manage verified plugin counter"' data-quint="stepUpdatesMonotonic" className="metric-value" aria-label="Total Updates" data-testid="total-updates">
            {state.totalUpdates}
          </output>
        </div>
      </section>

      <section className="counter-section" aria-label="Session Role">
        <h2>Active Role</h2>
        <div className="button-row" role="group" aria-label="Role Switcher">
          {ROLES.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className={role === entry.id ? "role-btn active" : "role-btn"}
              aria-pressed={role === entry.id}
              onClick={() => {
                selectRole(entry.id);
              }}
            >
              {entry.label}
            </button>
          ))}
        </div>
      </section>

      <section className="counter-section" aria-label="Counter Actions">
        <h2>Procedures</h2>
        <div className="button-row">
          <button
            type="button"
            disabled={pending}
            data-story='spec/counter/index.md, "Story: Manage verified plugin counter"' data-quint="increment"
            aria-label="Increment by 1"
            onClick={() => {
              void callRpc(role, { type: "increment", amount: 1 });
            }}
          >
            +1
          </button>
          <button
            type="button"
            disabled={pending}
            data-story='spec/counter/index.md, "Story: Manage verified plugin counter"' data-quint="increment"
            aria-label="Increment by 2"
            onClick={() => {
              void callRpc(role, { type: "increment", amount: 2 });
            }}
          >
            +2
          </button>
          <button
            type="button"
            disabled={pending}
            data-story='spec/counter/index.md, "Story: Manage verified plugin counter"' data-quint="decrement"
            aria-label="Decrement by 1"
            onClick={() => {
              void callRpc(role, { type: "decrement", amount: 1 });
            }}
          >
            -1
          </button>
          <button
            type="button"
            disabled={pending}
            data-story='spec/counter/index.md, "Story: Manage verified plugin counter"' data-quint="reset"
            aria-label="Reset Counter"
            onClick={() => {
              void callRpc(role, { type: "reset" });
            }}
          >
            Reset
          </button>
        </div>
      </section>

      {error ? (
        <div className="error-banner" role="alert" aria-label="Counter Refusal">
          {error}
        </div>
      ) : null}
    </main>
  );
}
