// spec/index.md, "Story: Check out"
import { createRoot } from "react-dom/client";
import { Button, Input, Label } from "../../generated/checkout/src/index.ts";
import { maxUnits, suggestedTakeBack, unitPrice } from "../../gen/index.ts";
import { balance } from "../ledger.ts";
import { checkout } from "./checkout.ts";
import "./styles.css";

const url = new URL(location.href);
const orderId = url.searchParams.get("order") ?? crypto.randomUUID();
if (!url.searchParams.has("order")) {
  url.searchParams.set("order", orderId);
  history.replaceState(null, "", url);
}
const root = createRoot(document.getElementById("root")!);
const shop = checkout(location.origin, orderId, () => root.render(<Checkout />));
const status = { Draft: "Draft", Pending: "Payment pending", Paid: "Paid in full", Cancelled: "Cancelled", OnHold: "On hold" };

function Checkout() {
  const { target: order, access, form, notice, loaded, changing } = shop.read();
  const { units, paid, due } = order;
  const reverse = suggestedTakeBack(order);
  const send = (event: Parameters<typeof shop.send>[0]) => ({
    disabled: !shop.allowed(event), onClick: () => { void shop.send(event); },
  });
  return (
    <main className="mx-auto max-w-3xl px-5 pt-8 pb-16 sm:pt-16">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
        <div className="flex items-center gap-2 font-semibold tracking-tight">
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.7" strokeLinejoin="round">
            <path d="M4 7 12 3l8 4v10l-8 4-8-4zM4 7l8 4 8-4m-8 4v10M8 5l8 4"/>
          </svg>
          The shop
        </div>
        <Button variant="outline" size="sm" data-story='spec/index.md, "Story: Reach the shop over HTTP"' data-quint="readRoute"
          onClick={() => { void shop.refresh(); }}>Refresh order</Button>
      </header>
      <section className="my-8 grid gap-3">
        <p className="font-mono text-xs break-all text-muted-foreground">ORDER · {orderId}</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Order checkout</h1>
        <p role="status" className="text-sm text-muted-foreground" data-story='spec/index.md, "Story: Reach the shop over HTTP"' data-quint="readRoute">
          {loaded ? `${status[order.status]} · ${paid}¢ paid · ${balance(order)}¢ due` : changing ? "Loading order…" : "Order unavailable"}
        </p>
      </section>
      <div className="grid gap-5 sm:grid-cols-2 sm:items-start">
        <div className="grid min-w-0 gap-5">
          <section aria-label="Summary" className="grid gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground">
            <h2 className="font-semibold">Order summary</h2>
            <p className="flex justify-between gap-3 text-sm"><span>{units} {units === 1 ? "item" : "items"} × {unitPrice}¢</span><span>{due}¢</span></p>
            <div className="flex items-baseline justify-between border-t border-border pt-4">
              <span className="text-sm font-medium">Balance</span>
              <span className="text-3xl font-semibold tracking-tight tabular-nums">{balance(order)}¢</span>
            </div>
            {order.status === "Draft" && <>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" data-story='spec/index.md, "Story: Change my mind"' data-quint="removeItem" {...send({ type: "removeItem", qty: 1 })}>Remove one</Button>
                <Button variant="outline" data-story='spec/index.md, "Story: Fill a draft"' data-quint="addItem" {...send({ type: "addItem", qty: 1 })}>Add one</Button>
              </div>
              <p className="text-sm text-muted-foreground">{maxUnits - units} more items fit in this order.</p>
              <Button data-story='spec/index.md, "Story: Check out"' data-quint="submit" {...send({ type: "submit" })}>Submit order</Button>
              <Button variant="ghost" data-story='spec/index.md, "Story: Start over"' data-quint="empty" {...send({ type: "empty" })}>Empty order</Button>
            </>}
            {order.status === "Cancelled" && <Button data-story='spec/index.md, "Story: Reopen a cancelled order"' data-quint="reopen"
              {...send({ type: "reopen" })}>Reopen draft</Button>}
          </section>
          {access.role === "Staff" && <section aria-label="Staff controls" className="grid gap-2">
            <Button data-story='spec/index.md, "Story: Put an order on hold"' data-quint="hold" {...send({ type: "hold" })}>Put on hold</Button>
            <Button variant="outline" data-story='spec/index.md, "Story: Put an order on hold"' data-quint="release" {...send({ type: "release" })}>Release hold</Button>
          </section>}
        </div>
        <div className="grid min-w-0 gap-5">
          <section className="grid gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground"
            data-story='spec/index.md, "Story: Reach the shop over HTTP"' data-quint="payRoute">
            <h2 className="font-semibold">Payment</h2>
            <p className="text-sm text-muted-foreground">
              {order.status === "Draft" ? "Submit the order to pay in whole cents." : order.status === "Paid" ? "This order is paid in full." : "You can pay in several installments."}
            </p>
            <shop.Form />
            {form.phase === "Uncertain" && <p className="text-sm">Retry to check the original payment, even if your balance has changed.</p>}
            {order.status === "Pending" && <div className="grid gap-2 border-t border-border pt-4">
              <Button variant="outline" data-story='spec/index.md, "Story: Take back a payment"' data-quint="takeBack"
                {...send({ type: "takeBack", amount: reverse })}>{reverse ? `Take back ${reverse}¢` : "Take back payment"}</Button>
              <Button variant="ghost" data-story='spec/index.md, "Story: Cancel"' data-quint="cancel" {...send({ type: "cancel" })}>Cancel order</Button>
            </div>}
          </section>
        </div>
      </div>
      <footer className="mt-6 grid gap-3 border-t border-border pt-5" data-story='spec/index.md, "Story: Check out"' data-quint="paymentAccessAllowed">
        {access.authenticated ?
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm">Signed in as {access.role}</span>
            <Button variant="outline" onClick={() => { void shop.signIn(""); }}>Sign out</Button>
          </div> :
          <form className="grid gap-2" onSubmit={(event) => {
            event.preventDefault();
            const field = event.currentTarget.elements.namedItem("credential");
            if (field instanceof HTMLInputElement && field.value) {
              void shop.signIn(field.value);
              field.value = "";
            }
          }}>
            <Label htmlFor="credential">Sign-in token</Label>
            <div className="flex items-center gap-2">
              <Input className="min-w-0" autoComplete="off" id="credential" name="credential" type="password" required />
              <Button type="submit" disabled={changing}>Sign in</Button>
            </div>
          </form>}
        {notice && <p role="alert" className="text-sm text-destructive">{notice}</p>}
      </footer>
    </main>
  );
}

window.addEventListener("online", shop.connection);
window.addEventListener("offline", shop.connection);
void shop.signIn("");
