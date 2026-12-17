export const payment = `Rule checkout.payment version 1.
Action pay changes Order as o with actor by of Role.
Field status uses Status.
Field units uses units from 0 to 60.
Field due uses cents from 0 to 300.
Field paid uses cents from 0 to 300.
Input amount uses cents from -9007199254740991 to 9007199254740991.
Allow exactly when by is Shopper and old.status is Pending and amount is greater than 0 cents and amount is at most old.due minus old.paid.
Set paid to old.paid plus amount.
Set status to if old.paid plus amount is old.due then Paid else Pending.
Keep units, due.
Emit nothing.
On refusal keep all and emit nothing.`;

export const orderTypes = `type Status = Draft | Pending | OnHold | Paid | Cancelled
type Order = { status: Status, units: int, due: int, paid: int }
type Role = Shopper | Staff
pure val initial: Order = { status: Draft, units: 0, due: 0, paid: 0 }`;

export const checkout = (body = payment) => [
  "# Order", "", "## Domain", "### Meaning", "```quint", orderTypes, "```",
  "## Story: Check out", "### A payment never exceeds the balance", "```formal", body, "```", "",
].join("\n");
