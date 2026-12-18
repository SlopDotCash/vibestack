export const actions = [
 ["examples/order", "spec/index.md", "canSubmit", "checkout.submit", [
   "Action submit changes Order as o with actor by of Role.",
   "Allow exactly when by is Shopper and old.status is Draft and old.units is greater than 0.",
   "Set status to Pending.",
   "Keep units, due, paid.",
 ]],
 ["examples/fullstack", "spec/client.md", "canQueue", "collaboration.queue", [
   "Action queue changes Client as c.",
   "Input op uses Op.",
   "Allow exactly when call opAllowed(call view(old), input.op).",
   "Set made to old.made plus 1.",
   "Append to pending { seq: old.made plus 1, op: input.op }.",
   "Keep confirmed, seen, online, refusals.",
 ]],
 ["examples/fullstack", "spec/server.md", "canRequest", "collaboration.request", [
   "Action request changes Server as s.",
   "Input client uses str.",
   "Input seq uses int.",
   "Input op uses Op.",
   "Allow exactly when no entry in old.log satisfies (entry.client is input.client and entry.seq is input.seq).",
   "Set todos to if call allows(old, input.client, input.seq, input.op) then call applyOp(old.todos, input.op) else old.todos.",
   "Set version to if call allows(old, input.client, input.seq, input.op) then old.version plus 1 else old.version.",
   "Append to log { client: input.client, seq: input.seq, op: input.op, ok: call allows(old, input.client, input.seq, input.op) }.",
   "Keep none.",
 ]],
 ["template", "spec/app/echo.md", "canEnter", "echo.enter", [
   "Action enter changes Echo as e.",
   "Input name uses SecretName.",
   "Allow exactly when old.sent is 0.",
   "Set name to input.name.",
   "Keep sent, net, heard.",
 ]],
] as const;

type Fixture = typeof actions[number];

export function migrateAction(text: string, [, , guard, id, body]: Fixture) {
  const start = text.indexOf("```quint\npure def " + guard + "(");
  const end = text.indexOf("```", start + 8);
  if (start < 0 || end <= start) throw new Error("missing source for " + id);
  const block = ["```formal", "Rule " + id + " version 2.", ...body, "Emit nothing.", "On refusal keep all and emit nothing.", ""];
  return text.slice(0, start) + block.join("\n") + text.slice(end);
}
