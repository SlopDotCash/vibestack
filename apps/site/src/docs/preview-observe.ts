import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { chromium, type Locator, type Page } from "playwright";
import type { Example } from "./preview-page.ts";

const visible = (locator: Locator) => locator.waitFor({ state: "visible", timeout: 3000 });
const progress = async (bar: Locator) => {
  await visible(bar);
  assert.equal(await bar.getAttribute("aria-valuenow"), null);
  assert.equal(await bar.getAttribute("data-state"), "indeterminate");
  assert.ok(await bar.locator("div").isVisible());
  return "An indeterminate bar appeared without a percentage.";
};

async function observe(page: Page, { id, control, name, role, variant }: Example) {
  const frame = page.frameLocator("iframe");
  const target = frame.locator('body[data-example="' + id + '"]').getByRole(role, { name, exact: true });
  await visible(target);
  assert.equal(await target.count(), 1);
  assert.ok(await target.evaluate((node) => Number(getComputedStyle(node).opacity) > 0 && getComputedStyle(node).getPropertyValue("--primary").trim()));
  const output = frame.locator("output");
  const locked = async (node: Locator) => {
    assert.ok(await node.isDisabled());
    await node.click({ force: true });
    await node.evaluate((element) => element.focus());
    assert.equal(await node.evaluate((element) => element === document.activeElement), false);
    await page.keyboard.press("Enter");
    await page.keyboard.press("Space");
  };
  switch (control) {
    case "Form":
    case "Button": {
      const button = frame.getByRole("button", { name: "Pay", exact: true });
      assert.equal(await button.getAttribute("aria-busy"), "true");
      await locked(button);
      if (control === "Form") {
        assert.equal(await target.getAttribute("aria-disabled"), "true");
        assert.equal(await target.getAttribute("aria-busy"), "true");
        assert.equal(await target.evaluate((form) => form.dispatchEvent(new SubmitEvent("submit", { bubbles: true, cancelable: true }))), false);
      }
      assert.equal(await output.innerText(), "No request sent");
      return control === "Button" ? "The loading button skipped focus and ignored activation." : "The busy form refused a submit request.";
    }
    case "LabeledField":
      assert.equal(await target.getAttribute("aria-invalid"), "true");
      await locked(target);
      await page.keyboard.type("9");
      assert.equal(await target.inputValue(), "0");
      assert.equal(await output.innerText(), "No edit");
      return "The field marked 0 invalid and refused typing.";
    case "Checkbox": {
      const checked = variant.startsWith("On");
      assert.equal(await target.isChecked(), checked);
      if (variant.endsWith("locked")) {
        await locked(target);
        assert.equal(await target.isChecked(), checked);
        return "The locked choice skipped focus and stayed " + (checked ? "on." : "off.");
      }
      assert.ok(await target.isEnabled());
      await target.press("Space");
      assert.equal(await target.isChecked(), !checked);
      await target.click();
      assert.equal(await target.isChecked(), checked);
      return "Space switched it " + (checked ? "off" : "on") + " and a click restored it.";
    }
    case "Dialog": {
      const trigger = frame.getByRole("button", { name: "Delete", exact: true });
      const keep = target.getByRole("button", { name: "Keep" });
      await keep.focus();
      for (const key of ["Shift+Tab", "Tab"]) {
        await page.keyboard.press(key);
        assert.ok(await target.evaluate((dialog) => dialog.contains(document.activeElement)));
      }
      await page.keyboard.press("Escape");
      await visible(trigger);
      await frame.locator("button:focus").waitFor();
      assert.ok(await trigger.evaluate((button) => button === document.activeElement));
      await trigger.press("Enter");
      await keep.click();
      assert.equal(await output.innerText(), "Example kept");
      await trigger.click();
      await target.getByRole("button", { name: "Delete" }).click();
      await visible(trigger);
      assert.equal(await output.innerText(), "Example removed");
      return "Tab stayed inside. Escape restored focus. Keep and Delete changed only this example.";
    }
    case "Status":
      assert.equal(await target.getAttribute("aria-live"), "polite");
      assert.equal(await target.innerText(), "Payment declined");
      return "Payment declined appeared in a polite live region.";
    case "List":
      assert.equal(await target.getByRole("listitem").count(), variant === "Empty" ? 0 : 1);
      assert.equal(await target.innerText(), variant === "Empty" ? "" : "Walk dog");
      return variant === "Empty" ? "The named list had no items." : "The list showed one item, Walk dog.";
    case "ListItem":
      assert.equal(await target.innerText(), "Water plants");
      assert.equal(await target.getAttribute("aria-busy"), String(variant === "Pending"));
      return "Water plants was marked " + (variant === "Pending" ? "busy." : "ready.");
    case "Alert":
      if (variant === "Refusal status") {
        assert.equal(await target.innerText(), "1 edit refused.");
        return "A single refused edit was announced as a status.";
      }
      assert.equal(await target.innerText(), "Change refused");
      return "Change refused appeared as an alert.";
    case "Card":
      if (variant === "Pending") return progress(target.getByRole("progressbar", { name: "Waiting for reply" }));
      if (variant === "Received") {
        assert.equal(await target.innerText(), "Hello");
        return "The Reply region showed Hello.";
      }
      assert.equal(await target.getByRole("alert", { name: "Reply failed" }).innerText(), "No reply");
      return "The Reply region showed a No reply alert.";
    case "Progress": return progress(target);
    case "ErrorMessage":
      assert.equal(await target.innerText(), "No reply");
      assert.equal(await target.getAttribute("aria-atomic"), "true");
      return "No reply appeared in an atomic alert.";
  }
}

export async function exercise(rows: (Example & { html: string })[]) {
  const pages = new Map<string, string>();
  for (const row of rows) {
    pages.set("/" + row.id, '<!doctype html><iframe width="350" height="256" allow="focus-without-user-activation" sandbox="allow-scripts" src="/demo/' + row.id + '"></iframe>');
    pages.set("/demo/" + row.id, row.html);
  }
  await using server = createServer((request, response) => {
    const body = pages.get(request.url ?? "");
    response.writeHead(body && request.method === "GET" ? 200 : 404, { "Content-Type": "text/html; charset=utf-8" });
    response.end(body);
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Preview listener unavailable");
  const origin = "http://127.0.0.1:" + address.port;
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ serviceWorkers: "block" });
    page.setDefaultTimeout(3000);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.origin === origin && pages.has(url.pathname) && route.request().method() === "GET") return route.continue();
      errors.push("Unexpected request " + url.origin);
      return route.abort();
    });
    const observations: string[] = [];
    for (const row of rows) {
      assert.ok((await page.goto(origin + "/" + row.id))?.ok());
      try { observations.push(await observe(page, row)); }
      catch (cause) { if (errors.length) throw new Error(row.id + " " + errors.join(" "), { cause }); throw cause; }
      assert.deepEqual(errors, []);
    }
    return { browser: browser.version(), observations };
  } finally { await browser.close(); }
}
