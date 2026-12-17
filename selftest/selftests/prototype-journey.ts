import assert from "node:assert/strict";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium, type Locator, type Page } from "playwright";
import { ownerConfigFor } from "../../packages/vibestack/src/config.ts";
import { served } from "../../packages/vibestack/src/explore.ts";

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

async function template(page: Page) {
  const hello = binding(page, "app/index", "Say hello");
  const echo = binding(page, "app/echo", "Hear back");
  const words = binding(page, "app/words", "Say something");
  const tally = binding(page, "app/tally", "Count greetings");
  await openSummary(page, hello("greet"), "Say hello");
  await shown(words("hello").first(), "Hello, Ada!");
  await shown(tally("greet").first(), "1 greeting");
  await openSummary(page, echo("ask"), "Ask for a reply");
  await shown(echo("deliver").first(), "Hello back!");
  await openSummary(page, echo("resend"), "No reply yet? Try again");
  await shown(echo("deliver").last(), "Hello back!");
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
  const client = binding(page, "client", "Edit the list in the browser");
  const server = binding(page, "client", "Hear back from the server");
  const edit = binding(page, "todo", "Keep a shared list of things to do")("edit");
  await client("goOffline").click();
  await openSummary(page, client("goOffline"), "Work offline");
  await openSummary(page, client("queue"), "Add “Buy apples”");
  await shown(client("visible"), "Buy apples");
  assert.ok(await server("receiveAck").isHidden());
  await openSummary(page, client("goOnline"), "Go online");
  await shown(server("receiveAck"), "Buy apples is synced.");
  for (const [label, outcome] of [
    ["Mark Buy apples done", "✓ Buy apples"], ["Rename Buy apples", "Buy green apples"],
    ["Remove Buy apples", "The list is empty."], ["Try a rename that gets refused", "1 edit refused. Your new title was not saved."],
  ]) {
    const choice = await openSummary(page, edit, label);
    await shown(choice.locator("p"), outcome);
  }
  assert.ok(await server("receiveRefusal").isVisible());
}

const prototypes: Record<string, Journey> = { template, assistant, dashboard, order, "everything-dev": counter, fullstack };

async function exercise(page: Page, address: string, journey: Journey, prototype: boolean) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.setDefaultTimeout(10_000);
  await page.goto(address);
  const missing = prototype && await page.evaluateHandle(() => {
    const selector = ":is(button,summary,select,form,a,input,textarea)[data-story][data-quint]";
    const pending = new Set(document.querySelectorAll(selector));
    for (const event of ["click", "change", "submit"]) document.addEventListener(event, (e) => {
      const el = e.target instanceof Element && e.target.closest(selector);
      if (el && (el.matches("form") ? "submit" : el.matches("select,input,textarea") ? "change" : "click") === event) pending.delete(el);
    }, true);
    return () => [...pending].map((el) => el.outerHTML.split(">")[0]);
  });
  await journey(page);
  if (missing) assert.deepEqual(await missing.evaluate((unvisited) => unvisited()), [], "Exercise every modeled prototype control and assert its outcome");
  assert.deepEqual(errors, [], "Uncaught errors in " + address);
}

export async function verifyJourneys(name: string, root: string) {
  let walk = prototypes[name];
  let live: Journey | undefined;
  if (name === "rust-game") ({ rustPrototype: walk, rustJourney: live } = await import("./rust-journey.ts"));
  if (name === "python-llm") ({ pythonPrototype: walk, pythonJourney: live } = await import("./python-journey.ts"));
  assert.ok(walk, "Add a prototype journey for " + name);
  const browser = await chromium.launch(name === "template" ? {} : { executablePath: chromium.executablePath() });
  try {
    await exercise(await browser.newPage(), pathToFileURL(path.join(root, "prototype/index.html")).href, walk, true);
    if (live) {
      const command = ownerConfigFor(root, "").explore?.command;
      assert.ok(command, "Set the same launch command used by exploration for " + name);
      const page = await browser.newPage();
      const journey = live;
      await served(root, { command }, root, (url) => exercise(page, url, journey, false), (failure) => assert.fail(failure.why + "\n" + failure.output));
    }
  } finally {
    await browser.close();
  }
}

if (import.meta.main) await verifyJourneys("template", path.resolve(import.meta.dirname, "../../template"));
