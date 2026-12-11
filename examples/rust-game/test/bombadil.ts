// spec/game.md, "Story: Control and observe the dungeon over HTTP"
// spec/game.md, "Story: Explore the dungeon and survive traps and guardians"
// spec/game.md, "Story: Reset the run as admin and preserve turn monotonicity"
import { always } from "@antithesishq/bombadil";
import { extract } from "@antithesishq/bombadil/browser";
export * from "@antithesishq/bombadil/browser/defaults";

const hudSnapshot = extract(({ document }) => {
  const phaseEl = document.querySelector<HTMLElement>('[data-testid="phase"]');
  const hpEl = document.querySelector<HTMLElement>('[data-testid="hp"]');
  const scoreEl = document.querySelector<HTMLElement>('[data-testid="score"]');
  const moveButtons = [...document.querySelectorAll<HTMLButtonElement>('button[data-action="move"]')];
  return {
    loaded: Boolean(phaseEl && hpEl && scoreEl),
    bound: moveButtons.length === 4 && moveButtons.every((button) => button.dataset.quint === "movePlayer" && Boolean(button.dataset.story)),
    phase: phaseEl?.textContent?.trim() ?? "",
    hp: Number(hpEl?.textContent?.trim() ?? "0"),
    score: Number(scoreEl?.textContent?.trim() ?? "0"),
    allMovesDisabled: moveButtons.every((b) => b.disabled),
  };
});

/** Displayed HP is always an integer in 0..=10. */
export const hpWithinBounds = always(() => {
  const s = hudSnapshot.current;
  return !s.loaded || (Number.isInteger(s.hp) && s.hp >= 0 && s.hp <= 10);
});

/** Displayed score is never negative or NaN. */
export const scoreNeverNegative = always(() => {
  const s = hudSnapshot.current;
  return !s.loaded || (Number.isSafeInteger(s.score) && s.score >= 0);
});

/** Movement controls are disabled once a run reaches Won or Lost. */
export const controlsDisabledOnTerminal = always(() => {
  const s = hudSnapshot.current;
  return !s.loaded || (s.bound && (s.phase === "Playing" || s.allMovesDisabled));
});
