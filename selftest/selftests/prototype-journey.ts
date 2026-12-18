import assert from "node:assert/strict";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium, type Locator, type Page } from "playwright";

type Journey = (page: Page) => Promise<void>;

function binding(page: Page, file: string, title: string) {
  const story = 'spec/' + file + '.md, "Story: ' + title + '"';
  return (action: string) => page.locator("[data-story='" + story + "'][data-quint='" + action + "']");
}

async function shown(locator: Locator, expected: string) {
  await locator.waitFor({ state: "visible" });
  assert.equal((await locator.innerText()).trim(), expected);
}

async function openSummary(page: Page, control: Locator, label: string) {
  const summary = control.and(page.getByText(label, { exact: true }));
  const detail = page.locator("details").filter({ has: summary });
  await summary.click();
  assert.ok(await summary.evaluate((node) => node.parentElement?.hasAttribute("open")), label);
  return detail.last();
}

// spec/app/echo.md, "Story: Hear back"
async function requestReply(page: Page, immediate: boolean) {
  const echo = binding(page, "app/echo", "Hear back");
  const ask = echo("ask").and(page.getByRole("button", { name: "Ask for a reply", exact: true }));
  const retry = echo("resend").and(page.getByRole("button", { name: "Try again", exact: true }));
  const reply = echo("deliver").and(page.getByRole("status", { name: "Reply", exact: true }));
  const attempts = page.getByRole("status", { name: "Request attempts", exact: true });
  await page.getByText("Try service conditions", { exact: true }).click();
  if (immediate) {
    await ask.click();
    await shown(reply, "Hello back!");
    await shown(attempts, "1 attempt");
    return;
  }
  const condition = page.getByRole("combobox", { name: "Service condition", exact: true });
  await condition.selectOption({ label: "Lose two replies" });
  await ask.click();
  await shown(echo("lose"), "No reply yet. Try again.");
  await shown(attempts, "2 attempts");
  assert.ok(await retry.evaluate((node) => node === document.activeElement));
  await condition.selectOption({ label: "Hold the reply" });
  await retry.click();
  assert.ok(await retry.isDisabled());
  await shown(echo("ask").and(page.getByRole("status", { name: "Request in progress", exact: true })), "Waiting for a reply…");
  await echo("deliver").and(page.getByRole("button", { name: "Deliver reply", exact: true })).click();
  await shown(reply, "Hello back!");
  await shown(attempts, "3 attempts");
}

async function template(page: Page) {
  const hello = binding(page, "app/index", "Say hello");
  const words = binding(page, "app/words", "Say something");
  const tally = binding(page, "app/tally", "Count greetings");
  const direct = await page.context().newPage();
  await direct.goto(page.url());
  await openSummary(direct, binding(direct, "app/index", "Say hello")("greet"), "Say hello");
  await requestReply(direct, true);
  assert.deepEqual(await direct.pageErrors(), []);
  await direct.close();
  await openSummary(page, hello("greet"), "Say hello");
  await shown(words("hello").first(), "Hello, Ada!");
  await shown(tally("greet").first(), "1 greeting");
  await requestReply(page, false);
  await openSummary(page, hello("canGreet"), "Open the link that greets Ada");
  await shown(page.getByText("Ada was greeted last.", { exact: false }), "Ada was greeted last. The count stays at 1.");
  await openSummary(page, hello("greet"), "Type Grace and greet again");
  await shown(words("hello").last(), "Hello, Grace!");
  await shown(tally("greet").last(), "2 greetings");
}

async function assistant(page: Page) {
  const bill = binding(page, "assistant", "Look up the bill")("reply");
  const payment = binding(page, "assistant", "Pay a bill");
  const ask = binding(page, "assistant", "Take a turn")("begin");
  const save = binding(page, "assistant", "Keep my details safe")("saveCard");
  await shown(bill, "Your biller reports $42.00 due.");
  await page.getByText("Payment method", { exact: true }).click();
  await save.click();
  assert.ok(await save.isDisabled());
  await shown(save, "Card saved");
  await payment("decline").click();
  await shown(page.locator("#receipt"), "Payment declined. No charge was made.");
  assert.ok(await payment("confirm").isHidden());
  await ask.click();
  assert.ok(await payment("confirm").isVisible());
  assert.equal(await page.locator("#receipt").textContent(), "");
  await payment("confirm").click();
  await shown(bill, "Electricity · $42.00");
  await shown(page.locator("#receipt"), "Payment submitted. You approved a single charge of $42.00.");
  assert.ok(await payment("confirm").isHidden());
}

async function dashboard(page: Page) {
  const tracker = (title: string) => binding(page, "tracker", title);
  const status = tracker("Edit through the dashboard")("setStatus");
  const notify = tracker("Be told what changed and what is due")("notify");
  const channel = binding(page, "projects", "Know which project a channel means")("setChannel");
  const project = binding(page, "projects", "Connect a sheet as a project");
  const fresh = binding(page, "kernel", "Only recent requests are accepted")("isFresh");
  const list = binding(page, "kernel", "A list page never comes up empty")("pageStart");
  await shown(tracker("See what is wrong with the data")("problems"), "The sheet lists Ama, who isn’t on the team.");
  await tracker("Edit the spreadsheet directly")("fix").click();
  await shown(page.locator("#owners"), "Owner · Ana");
  await status.selectOption("Done");
  assert.ok(await notify.isDisabled());
  await status.selectOption("Doing");
  await notify.click();
  await shown(page.locator("#notice"), "Ana’s reminder · #1 due today");
  assert.ok(await notify.isDisabled());
  await page.getByText("Tasks in chat", { exact: true }).click();
  await shown(fresh, "This request is over five minutes old. Send a new one to see tasks.");
  await page.locator("#refresh").click();
  await shown(list, "Page 1 of 2\n#1 · Doing\n#2 · Doing\n#3 · Done");
  await page.locator("#next").click();
  await shown(list, "Page 2 of 2\n#4 · Review");
  await page.locator("#back").click();
  await page.locator("#saved").click();
  await shown(fresh, "The list got shorter. Showing the last page.");
  await shown(list, "Page 2 of 2\n#4 · Review");
  await page.getByText("Project settings", { exact: true }).click();
  await project("disconnect").click();
  assert.ok(await channel.isDisabled());
  assert.ok(await status.isHidden());
  await project("connect").click();
  await channel.selectOption("#website");
  await shown(page.locator("#channel"), "Use /tasks in #website for Website launch.");
  await page.locator("#refresh").click();
  await shown(fresh, "Latest tasks in #website");
}

async function order(page: Page) {
  const action = (title: string, name: string) => binding(page, "index", title)(name);
  const button = (story: string, quint: string, name: string) =>
    action(story, quint).and(page.getByRole("button", { name, exact: true }));
  const change = button("Change my mind", "removeItem", "Remove one");
  // spec/index.md, "Story: Fill a draft"
  const add = button("Fill a draft", "addItem", "Add one");
  // spec/index.md, "Story: Check out"
  const submit = button("Check out", "submit", "Submit order");
  const pay = action("Check out", "pay");
  const amount = action("Check out", "paymentReady").and(page.getByRole("textbox", { name: "Amount in cents", exact: true }));
  const feedback = action("Check out", "finishPayment").and(page.getByRole("status", { name: "Payment status", exact: true }));
  const form = action("Check out", "beginPayment").and(page.getByRole("form", { name: "Payment", exact: true }));
  assert.ok(await form.isHidden() && await pay.isHidden());
  const takeBack = action("Take back a payment", "takeBack");
  const balance = action("Reach the shop over HTTP", "readRoute");
  await change.click();
  await shown(page.locator("#items"), "2 items · 10¢");
  for (let units = 2; units < 60; units++) await add.press("Enter");
  await shown(page.locator("#items"), "60 items · 300¢");
  assert.ok(await add.isDisabled());
  await change.click();
  await shown(page.locator("#items"), "59 items · 295¢");
  await add.click();
  await shown(page.locator("#items"), "60 items · 300¢");
  assert.ok(await add.isDisabled());
  await button("Start over", "empty", "Empty order").click();
  assert.ok(await submit.isDisabled() && await change.isDisabled());
  await add.click();
  await add.click();
  await submit.click();
  assert.ok(await takeBack.isDisabled());
  assert.ok(await form.isVisible() && await feedback.count() === 1);
  const help = button("Check out", "canPay", "Payment details");
  await help.click();
  const dialog = action("Check out", "canPay").and(page.getByRole("dialog", { name: "Payment details", exact: true }));
  assert.ok(await dialog.getByRole("button", { name: "Close" }).evaluate((node) => node === document.activeElement));
  await page.keyboard.press("Escape");
  assert.ok(await dialog.isHidden() && await help.evaluate((node) => node === document.activeElement));
  for (let n = 1; n <= 4; n++) {
    await amount.fill(String(n));
    const send = button("Check out", "pay", "Pay " + n + "¢");
    assert.ok(await send.isEnabled());
    if (n % 2) await send.click();
    else await amount.press("Enter");
    await shown(balance, "Payment pending · " + n + "¢ paid · " + (10 - n) + "¢ due");
    await button("Take back a payment", "takeBack", "Take back " + n + "¢").click();
    await shown(balance, "Payment pending · 0¢ paid · 10¢ due");
    assert.ok(await takeBack.isDisabled());
  }
  await button("Check out", "pay", "Pay 5¢").click();
  await shown(balance, "Payment pending · 5¢ paid · 5¢ due");
  await page.getByText("Staff controls", { exact: true }).click();
  await page.getByText("Try service conditions", { exact: true }).click();
  const identity = page.getByLabel("Signed in as");
  const hold = button("Put an order on hold", "hold", "Put on hold");
  assert.ok(await hold.isDisabled());
  await identity.selectOption("Staff");
  assert.ok(await pay.isDisabled());
  await hold.click();
  await shown(balance, "On hold · 5¢ paid · 5¢ due");
  assert.ok(await pay.isHidden());
  await button("Put an order on hold", "release", "Release hold").click();
  await identity.selectOption("Shopper");
  await button("Take back a payment", "takeBack", "Take back 5¢").click();
  await shown(balance, "Payment pending · 0¢ paid · 10¢ due");
  await button("Check out", "pay", "Pay 5¢").click();
  await button("Cancel", "cancel", "Cancel order").click();
  await shown(balance, "Cancelled · 5¢ refunded");
  await button("Reopen a cancelled order", "reopen", "Reopen draft").click();
  await shown(balance, "Draft · 0¢ paid · 10¢ due");
  await submit.click();
  const service = page.getByLabel("Payment service");
  await amount.fill("3");
  for (const person of ["Staff", "Signed out"]) {
    await identity.selectOption(person);
    assert.ok(await pay.isDisabled());
    assert.equal(await amount.inputValue(), "5");
  }
  await identity.selectOption("Shopper");
  await service.selectOption("Unavailable");
  assert.ok(await pay.isDisabled());
  await service.selectOption("Refuse next payment");
  await amount.press("Enter");
  assert.ok(await feedback.isVisible());
  await shown(feedback, "Payment refused. Your balance is unchanged.");
  await shown(balance, "Payment pending · 0¢ paid · 10¢ due");
  await service.selectOption("Delay next reply");
  await amount.fill("4");
  await amount.press("Enter");
  assert.ok(await amount.isDisabled() && await pay.isDisabled());
  assert.equal(await form.getAttribute("aria-busy"), "true");
  await page.getByRole("button", { name: "Report lost reply" }).click();
  await button("Check out", "pay", "Retry payment").click();
  await shown(balance, "Payment pending · 4¢ paid · 6¢ due");
  for (const value of ["", "0", "7", "07", "1.0000000000000000001", String(Number.MAX_SAFE_INTEGER)]) {
    await amount.fill(value);
    assert.ok(await pay.isDisabled());
    await amount.press("Enter");
    await shown(balance, "Payment pending · 4¢ paid · 6¢ due");
  }
  await amount.fill("5");
  await button("Check out", "pay", "Pay 5¢").click();
  await shown(balance, "Payment pending · 9¢ paid · 1¢ due");
  await page.getByRole("button", { name: "Deliver reply" }).click();
  await shown(balance, "Payment pending · 9¢ paid · 1¢ due");
  await service.selectOption("Lose next reply");
  await amount.press("Enter");
  await shown(feedback, "Reply lost. Retry to check this payment.");
  await button("Check out", "pay", "Retry payment").click();
  await shown(balance, "Paid in full · 10¢ paid · 0¢ due");
  assert.ok(await pay.isHidden());
}

async function counter(page: Page) {
  const controls = binding(page, "counter/index", "Manage verified plugin counter");
  for (const [name, label, value] of [
    ["increment", "Increment by 1", "3"], ["increment", "Increment by 2", "4"],
    ["decrement", "Decrement by 1", "1"], ["reset", "Reset as admin", "0"],
  ]) {
    const detail = await openSummary(page, controls(name), label);
    await shown(detail.locator(controls("alwaysNonNegative")), value);
    await shown(detail.locator(controls("stepUpdatesMonotonic")), "Total updates · 2");
    assert.equal(await page.locator("details[open]").count(), 1);
  }
}

async function fullstack(page: Page) {
  // spec/client.md, "Story: Edit the list in the browser"
  const client = binding(page, "client", "Edit the list in the browser");
  // spec/client.md, "Story: Hear back from the server"
  const server = binding(page, "client", "Hear back from the server");
  // eslint-disable-next-line no-warning-comments -- The story citation must use the exact filename.
  // spec/todo.md, "Story: Keep a shared list of things to do"
  const edit = binding(page, "todo", "Keep a shared list of things to do")("edit");
  const tabs = edit.and(page.getByRole("group", { name: "Shared list edits", exact: true }));
  // spec/server.md, "Story: Change the list over HTTP"
  const accepted = binding(page, "server", "Change the list over HTTP")("acceptedAs");
  const button = (control: Locator, name: string, scope: Page | Locator = page) => control.and(scope.getByRole("button", { name, exact: true }));
  const offline = button(client("goOffline"), "Work offline");
  const online = button(client("goOnline"), "Go online");
  const list = (tab: string) => client("visible").and(tabs.getByRole("list", { name: "To-dos in the " + tab + " tab", exact: true }));
  const first = list("first");
  const other = list("other");
  const row = first.getByRole("listitem").and(server("receiveAck"));
  const connection = server("receiveAck").and(page.getByRole("status"));
  const refusal = server("receiveRefusal").and(page.getByRole("status"));
  const form = client("queue").and(page.locator("form"));
  const title = client("queue").and(form.getByRole("textbox", { name: "New to-do", exact: true }));
  const add = button(client("queue"), "Add", form);
  const item = (tab: Locator, name: string) => shown(button(edit, "Rename " + name, tab), name);
  const rename = async (from: string, to: string) => {
    await button(edit, "Rename " + from, first).click();
    const field = edit.and(first.getByRole("textbox", { name: "New title of " + from, exact: true }));
    const save = button(edit, "Save", edit.and(first.locator("form")));
    await field.fill(" \u00a0 ");
    assert.ok(await save.isDisabled());
    await field.fill(" " + to + " ");
    await save.click();
    await item(first, to);
  };
  await offline.click();
  await title.fill(" \u00a0 ");
  assert.ok(await add.isDisabled());
  await shown(connection, "Offline · 0 pending");
  await title.fill(" Buy apples ");
  await add.click();
  await item(first, "Buy apples");
  await shown(connection, "Offline · 1 pending");
  assert.equal(await row.getAttribute("aria-busy"), "true");
  assert.equal(await other.getByRole("listitem").count(), 0);
  await online.click();
  await shown(connection, "Online · Synced");
  assert.equal(await row.getAttribute("aria-busy"), "false");
  await item(other, "Buy apples");
  await edit.and(first.getByRole("checkbox", { name: "Mark Buy apples done", exact: true })).click();
  for (const tab of [first, other]) {
    assert.ok(await edit.and(tab.getByRole("checkbox", { name: "Mark Buy apples not done", exact: true })).isChecked());
  }
  await rename("Buy apples", "Buy green apples");
  await item(other, "Buy green apples");
  await page.getByText("Sync details", { exact: true }).click();
  const state = page.getByRole("status", { name: "Service state", exact: true });
  const outcome = page.getByRole("status", { name: "Retry outcome", exact: true });
  const retry = button(accepted, "Repeat last request");
  const reuse = button(accepted, "Reuse number for another edit");
  await shown(state, "Version 3 · 3 recorded · 0 removed");
  await retry.click();
  await shown(outcome, "Accepted before. No new change.");
  await reuse.click();
  await shown(outcome, "Refused. No new change.");
  await shown(state, "Version 3 · 3 recorded · 0 removed");
  await offline.click();
  assert.ok(await retry.isDisabled() && await reuse.isDisabled());
  await rename("Buy green apples", "Buy red apples");
  await button(edit, "Remove Buy green apples", other).click();
  await shown(connection, "Offline · 1 pending");
  await item(first, "Buy red apples");
  await shown(page.getByText("No items", { exact: true }), "No items");
  await shown(state, "Version 4 · 4 recorded · 1 removed");
  await online.click();
  await shown(connection, "Online · Synced");
  await shown(refusal, "1 edit refused.");
  for (const tab of [first, other]) assert.equal(await tab.getByRole("listitem").count(), 0);
  await shown(state, "Version 4 · 5 recorded · 1 removed");
  await retry.click();
  await shown(outcome, "Refused. No new change.");
  await shown(refusal, "1 edit refused.");
  await shown(state, "Version 4 · 5 recorded · 1 removed");
}

const prototypes: Record<string, Journey> = { template, assistant, dashboard, order, "everything-dev": counter, fullstack };

async function exercise(page: Page, address: string, journey: Journey) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.setDefaultTimeout(10_000);
  await page.goto(address);
  const missing = await page.evaluateHandle(() => {
    const selector = ":is(button,summary,select,form,a,input,textarea)[data-story][data-quint]";
    const pending = new Set(document.querySelectorAll(selector));
    for (const event of ["click", "change", "submit"]) document.addEventListener(event, (e) => {
      const el = e.target instanceof Element && e.target.closest(selector);
      if (el && (el.matches("form") ? "submit" : el.matches("select,input,textarea") ? "change" : "click") === event) pending.delete(el);
    }, true);
    return () => [...pending].map((el) => el.outerHTML.split(">")[0]);
  });
  await journey(page);
  assert.deepEqual(await missing.evaluate((unvisited) => unvisited()), [], "Exercise every modeled prototype control and assert its outcome");
  assert.deepEqual(errors, [], "Uncaught errors in " + address);
}

export async function verifyJourneys(name: string, root: string) {
  const walk = prototypes[name];
  assert.ok(walk, "Add a prototype journey for " + name);
  const browser = await chromium.launch(name === "template" ? {} : { executablePath: chromium.executablePath() });
  try {
    const context = await browser.newContext();
    await exercise(await context.newPage(), pathToFileURL(path.join(root, "prototype/index.html")).href, walk);
  } finally {
    await browser.close();
  }
}

if (import.meta.main) await verifyJourneys("template", path.resolve(import.meta.dirname, "../../template"));
