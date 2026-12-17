// spec/index.md, "Story: Check out"
import * as Effect from "effect/Effect";
import { createForm, type Snapshot } from "../../generated/checkout/presenter.ts";
import {
  type Event, type PaymentAccess, currentPayment, emptyPaymentForm, enabled, finishPayment, initial,
  usePaymentSnapshot,
} from "../../gen/index.ts";
import { request, type Receipt, SignInRequired } from "./client.vibe";

type Action = Exclude<Event, { type: "pay" }>;
const anonymous: PaymentAccess = { authenticated: false, available: false, principal: 0, role: "Shopper" };
const empty: Snapshot = { target: initial, access: anonymous, form: emptyPaymentForm, value: "" };

export function checkout(base: string, id: string, render: () => void) {
  let identity = 0;
  let token = "";
  let key: string | undefined;
  let changing = false;
  let loaded = false;
  let notice = "";
  const payment = createForm(empty, (accepted) => { void pay(accepted); });

  function update(next: Snapshot) {
    payment.update(next);
    render();
  }

  async function http(credential: string, event?: Event, paymentKey?: string) {
    return Effect.runPromise(request(base, id, credential, event, paymentKey).pipe(
      Effect.match({
        onSuccess: (receipt) => receipt,
        onFailure: (e) => e instanceof SignInRequired ? "unauthorized" as const : "unavailable" as const,
      }),
    ));
  }

  function receive(reply: Receipt, message: string) {
    const now = payment.get();
    notice = message;
    loaded = true;
    if (reply.revision < now.form.revision) return render();
    update({ ...now, target: reply.order, form: { ...now.form, revision: reply.revision } });
  }

  // spec/index.md, "Story: Reach the shop over HTTP"
  async function signIn(credential: string, message = "") {
    const person = ++identity;
    key = undefined;
    token = "";
    changing = true;
    notice = "";
    const before = payment.get();
    update({ ...empty, target: before.target, form: { ...empty.form, revision: before.form.revision } });
    const reply = await http(credential);
    if (identity !== person) return;
    changing = false;
    if (typeof reply === "string") {
      notice = reply === "unauthorized" ? "Check your sign-in token." : "The shop is unavailable. Try again.";
      return render();
    }
    token = credential;
    const now = payment.get();
    const access: PaymentAccess = reply.role
      ? { authenticated: true, principal: person, available: navigator.onLine, role: reply.role }
      : anonymous;
    loaded = true;
    notice = message;
    update(reply.revision < now.form.revision ? { ...now, access } :
      { ...now, access, target: reply.order, form: { ...now.form, revision: reply.revision } });
  }

  async function refresh() {
    const person = identity;
    const reply = await http(token);
    if (person !== identity) return;
    if (reply === "unauthorized") return signIn("", "Sign in again to continue.");
    if (reply === "unavailable") {
      notice = "Could not refresh this order.";
      return render();
    }
    receive(reply, "");
  }

  // spec/index.md, "Story: Check out / Late replies never roll the order back"
  async function pay({ form }: Snapshot) {
    key ??= crypto.randomUUID();
    notice = "";
    render();
    const { principal, ticket, amount } = form;
    const reply = await http(token, { type: "pay", amount }, key);
    const now = payment.get();
    if (principal !== identity || !currentPayment(now.form, principal, ticket)) return;
    if (reply === "unauthorized") return signIn("", "Sign in again to continue.");
    if (reply === "unavailable") {
      update({ ...now, form: finishPayment(now.form, principal, ticket, now.form.revision, "Lost") });
      return refresh();
    }
    key = undefined;
    const target = usePaymentSnapshot(now.form, principal, ticket, reply.revision) ? reply.order : now.target;
    const next = finishPayment(now.form, principal, ticket, reply.revision, reply.accepted ? "Acknowledged" : "Denied");
    update({ ...now, target, form: next, value: reply.accepted ? "" : now.value });
  }

  function allowed(event: Action) {
    const { access, form, target } = payment.get();
    return access.authenticated && access.available && !changing && form.phase !== "Sending" &&
      form.phase !== "Uncertain" && enabled(target, event, access.role);
  }

  async function send(event: Action) {
    if (!allowed(event)) return;
    const person = identity;
    changing = true;
    notice = "";
    connection();
    const reply = await http(token, event);
    if (person !== identity) return;
    changing = false;
    if (reply === "unauthorized") return signIn("", "Sign in again to continue.");
    connection();
    if (reply === "unavailable") return refresh();
    receive(reply, reply.accepted ? "" : "This order changed. Review the current balance.");
  }

  function connection() {
    const now = payment.get();
    update({ ...now, access: { ...now.access, available: navigator.onLine && !changing } });
  }

  return {
    Form: payment.Form, allowed, send, signIn, refresh, connection,
    read: () => ({ ...payment.get(), changing, loaded, notice }),
  };
}
