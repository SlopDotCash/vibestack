import { join } from "node:path";
import { chromium } from "playwright";
import { build } from "vite";
import { expect, it } from "vitest";

declare const row: typeof import("./row.tsx");

// spec/client.md, "Story: Edit the list in the browser"; spec/todo.md, "Story: Keep a shared list of things to do"
it("rechecks permission before renaming and returns focus to an available control or the row", async () => {
  const result = await build({
    configFile: false,
    logLevel: "error",
    oxc: { jsx: { development: false } },
    define: { "process.env.NODE_ENV": '"production"' },
    build: { write: false, lib: { entry: join(import.meta.dirname, "row.tsx"), formats: ["iife"], name: "row" } },
  });
  const bundle = Array.isArray(result) ? result[0] : result;
  if (!("output" in bundle)) throw new Error("Expected a built to-do row");
  const browser = await chromium.launch({ channel: "chromium" });
  try {
    const page = await browser.newPage();
    await page.addScriptTag({ content: bundle.output[0].code });
    const rename = page.getByRole("button", { name: "Rename Milk", exact: true });
    const field = page.getByRole("textbox", { name: "New title of Milk", exact: true });
    const tick = page.getByRole("checkbox", { name: "Mark Milk done", exact: true });
    const remove = page.getByRole("button", { name: "Remove Milk", exact: true });
    const task = page.getByRole("listitem", { name: "Task Milk", exact: true });
    const edit = async () => {
      await page.evaluate(() => row.render());
      await rename.click();
      expect(await field.getAttribute("data-quint")).toBe("edit");
      expect(await field.getAttribute("data-story")).toBe('spec/todo.md, "Story: Keep a shared list of things to do"');
      await field.fill(" Tea ");
      expect(await field.getAttribute("aria-invalid")).toBe("false");
    };
    await page.evaluate(() => row.render());
    expect(await task.getAttribute("data-story")).toBe('spec/client.md, "Story: Hear back from the server"');
    expect(await task.getAttribute("data-quint")).toBe("receiveAck");
    expect(await task.getAttribute("tabindex")).toBe("-1");
    for (const control of [rename, tick, remove]) {
      expect(await control.getAttribute("data-story")).toBe('spec/todo.md, "Story: Keep a shared list of things to do"');
      expect(await control.getAttribute("data-quint")).toBe("edit");
    }
    for (const [canTick, canRemove, target] of [[true, true, tick], [false, true, remove], [false, false, task]] as const) {
      await edit();
      await page.evaluate(([tick, remove]) => row.render(false, tick, remove), [canTick, canRemove]);
      expect(await field.getAttribute("aria-invalid")).toBe("true");
      await field.press("Enter");
      expect(await rename.isDisabled()).toBe(true);
      expect(await target.evaluate((node) => document.activeElement === node)).toBe(true);
      expect(await page.evaluate(() => row.edits)).toEqual([]);
    }
    await edit();
    await page.evaluate(() => row.render(false));
    await field.press("Tab");
    expect(await remove.evaluate((node) => document.activeElement === node)).toBe(true);
    expect(await page.evaluate(() => row.edits)).toEqual([]);
    await edit();
    await field.press("Enter");
    expect(await rename.evaluate((node) => document.activeElement === node)).toBe(true);
    expect(await page.evaluate(() => row.edits)).toEqual([{ tag: "Rename", id: "one", title: "Tea" }]);
  } finally {
    await browser.close();
  }
});
