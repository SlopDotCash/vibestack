import assert from "node:assert/strict";
import type { Page } from "playwright";

const supplies = "Fight guardians, gather supplies and heal";
const actions = {
  readGameRoute: ["Control and observe the dungeon over HTTP", ""],
  movePlayer: ["Explore the dungeon and survive traps and guardians", "/move"],
  attack: [supplies, "/attack"],
  pickup: [supplies, "/pickup"],
  usePotion: [supplies, "/potion"],
  unlockVault: ["Unlock the vault to win and submit a leaderboard score", "/unlock"],
  resetGame: ["Reset the run as admin and preserve turn monotonicity", "/reset"],
} as const;
type Action = keyof typeof actions;

const directions = { Up: [0, -1], Right: [1, 0], Down: [0, 1], Left: [-1, 0] } as const;
type Direction = keyof typeof directions;
type Milestone = [action: Action, moves: Direction[], turn: number, hp: number, score: number, x: number, y: number, guardians: number];
const route: Milestone[] = [
  ["movePlayer", ["Up", "Right"], 2, 10, 0, 2, 0, 2],
  ["attack", ["Right", "Right"], 4, 8, 100, 2, 0, 1],
  ["movePlayer", ["Right", "Down"], 6, 8, 100, 3, 1, 1],
  ["pickup", [], 7, 6, 110, 3, 1, 1],
  ["usePotion", [], 8, 8, 110, 3, 1, 1],
  ["attack", ["Down", "Down"], 10, 6, 210, 3, 1, 0],
  ["movePlayer", ["Down", "Down", "Left", "Left", "Down", "Down"], 16, 4, 210, 1, 5, 0],
  ["pickup", [], 17, 4, 260, 1, 5, 0],
  ["movePlayer", ["Down", "Right", "Right", "Right", "Right", "Right"], 23, 4, 260, 6, 6, 0],
  ["unlockVault", [], 24, 4, 514, 6, 6, 0],
];

async function control(page: Page, action: Action, dir?: Direction) {
  const element = page.locator(`[data-quint="${action}"]` + (dir ? `[data-dir="${dir}"]` : ""));
  assert.equal(await element.getAttribute("data-story"), `spec/game.md, "Story: ${actions[action][0]}"`);
  if (dir) assert.equal(await element.getAttribute("aria-label"), (action === "attack" ? "Attack " : "Move ") + dir);
  assert.ok(await element.isVisible());
  return element;
}

async function observe(page: Page) {
  const role = await control(page, "readGameRoute");
  await role.selectOption("Spectator");
  assert.equal(await page.locator("button[data-quint]:enabled").count(), 0);
  await role.selectOption("Player");
  assert.ok(await (await control(page, "resetGame")).isDisabled());
  return role;
}

export async function rustPrototype(page: Page) {
  const role = await observe(page);
  const hud = page.locator("#hud");
  const initial = "Turn 0 · 10/10 HP · 0 pts";
  assert.equal(await hud.textContent(), initial);
  for (const [action, , turn, hp, score, x, y, guardians] of route) {
    assert.equal(await page.locator("button:enabled").count(), 1);
    await (await control(page, action)).click();
    assert.equal(await hud.textContent(), `Turn ${turn} · ${hp}/10 HP · ${score} pts`);
    assert.equal(await page.getByRole("img").getAttribute("aria-label"), `You are at (${x}, ${y}). Guardians left: ${guardians}`);
  }
  assert.match(await page.getByRole("status").innerText(), /Vault unlocked/);
  assert.equal(await page.locator("button:enabled").count(), 0);
  await role.selectOption("Admin");
  await (await control(page, "resetGame")).click();
  assert.equal(await hud.textContent(), initial);
  assert.equal(await role.inputValue(), "Player");
}

interface State {
  turn: number;
  hp: number;
  score: number;
  playerPos: { x: number; y: number };
  guardians: { hp: number }[];
  keys: number;
  potions: number;
  gold: number;
  phase: string;
}

async function checkHud(page: Page, state: State) {
  await page.getByTestId("turn").filter({ hasText: new RegExp(`^${state.turn}$`) }).waitFor();
  const shown = await page.locator("[data-testid]").evaluateAll((rows) =>
    Object.fromEntries(rows.map((el) => [el.getAttribute("data-testid"), el.textContent])));
  assert.deepEqual(shown, {
    phase: state.phase, turn: String(state.turn), hp: String(state.hp),
    keys: String(state.keys), bag: `${state.potions} / ${state.gold}`, score: String(state.score),
  });
}

export async function rustJourney(page: Page) {
  const game = new URL("/api/game", page.url()).href;
  const [request] = await Promise.all([page.waitForRequest(game), page.reload()]);
  const read = await request.response();
  assert.ok(read);
  assert.equal(read.status(), 200);
  assert.equal(read.request().method(), "GET");
  const { state: initial } = await read.json() as { state: State };
  let state = initial;
  assert.deepEqual([state.turn, state.hp, state.score, state.phase], [0, 10, 0, "Playing"]);
  await checkHud(page, state);
  const role = await observe(page);
  const status = page.getByRole("status");
  async function send(action: Action, dir?: Direction, mode: "click" | "refused" | "keyboard" = "click") {
    const button = await control(page, action, dir);
    const refused = mode === "refused";
    const [response] = await Promise.all([
      page.waitForResponse(game + actions[action][1]),
      mode === "keyboard" ? button.press("Arrow" + dir) : button.click(),
    ]);
    const request = response.request();
    assert.equal(request.method(), "POST");
    assert.equal(await request.headerValue("x-vaultbound-role"), action === "resetGame" ? "Admin" : "Player");
    assert.deepEqual(request.postDataJSON(), dir ? { dir } : {});
    assert.equal(response.status(), refused ? 409 : 200, `${action} ${dir ?? ""} on turn ${state.turn}`);
    if (refused) {
      assert.deepEqual(await response.json(), { code: "rejected", error: "transition rejected by game rules" });
      await status.filter({ hasText: "transition rejected by game rules" }).waitFor();
      const snapshot = await page.request.get(game);
      assert.deepEqual((await snapshot.json() as { state: State }).state, state);
    } else {
      const { state: next } = await response.json() as { state: State };
      const [dx, dy] = action === "movePlayer" && dir ? directions[dir] : [0, 0];
      if (action === "resetGame") assert.deepEqual(next, initial);
      else {
        assert.equal(next.turn, state.turn + 1);
        assert.deepEqual(next.playerPos, { x: state.playerPos.x + dx, y: state.playerPos.y + dy });
      }
      state = next;
    }
    await checkHud(page, state);
    if (!refused) assert.equal(await status.textContent(), "");
  }
  await send("movePlayer", "Right", "refused");
  for (const dir of Object.keys(directions) as Direction[]) await send("attack", dir, "refused");
  for (const action of ["pickup", "usePotion", "unlockVault"] as const) await send(action, undefined, "refused");
  for (const [action, moves, turn, hp, score, x, y, guardians] of route) {
    if (moves.length) for (const dir of moves) await send(action, dir);
    else await send(action);
    assert.deepEqual([state.turn, state.hp, state.score, state.playerPos.x, state.playerPos.y, state.guardians.length],
      [turn, hp, score, x, y, guardians]);
  }
  assert.equal(state.phase, "Won");
  assert.equal(await page.locator("button[data-quint]:enabled").count(), 0);
  await role.selectOption("Admin");
  assert.equal(await page.locator("button[data-quint]:enabled").count(), 1);
  await send("resetGame");
  await role.selectOption("Player");
  const detour: Direction[] = ["Down", "Down", "Up", "Up", "Up", "Right", "Right", "Right", "Down", "Right", "Down", "Up", "Right", "Left"];
  for (const dir of detour) await send("movePlayer", dir, "keyboard");
  assert.deepEqual([state.turn, state.hp, state.phase], [14, 0, "Lost"]);
  assert.match(await page.getByRole("list", { name: "Combat log" }).innerText(), /Triggered spike trap and fell/);
  assert.equal(await page.locator("button[data-quint]:enabled").count(), 0);
}
