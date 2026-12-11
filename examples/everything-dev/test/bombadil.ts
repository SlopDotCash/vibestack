// spec/counter/index.md, "The counter value is never negative"
import { always } from "@antithesishq/bombadil";
import { extract } from "@antithesishq/bombadil/browser";
export * from "@antithesishq/bombadil/browser/defaults";

// spec/counter/index.md, "Story: Manage verified plugin counter"
const journeyBound = extract(({ document }) => {
  const root = document.getElementById("root");
  if (!root || root.childElementCount === 0) return true;
  const main = root.querySelector("main");
  return main?.getAttribute("data-story") === 'spec/counter/index.md, "Story: Manage verified plugin counter"' && main.getAttribute("data-quint") === "increment";
});

export const journeyMatchesTheModel = always(() => journeyBound.current);

const counterReading = extract(({ document }) => {
  const valueEl = document.querySelector<HTMLElement>('output[aria-label="Counter Value"]');
  const updatesEl = document.querySelector<HTMLElement>('output[aria-label="Total Updates"]');
  const value = valueEl ? Number(valueEl.textContent?.trim() ?? "0") : 0;
  const totalUpdates = updatesEl ? Number(updatesEl.textContent?.trim() ?? "0") : 0;
  return {
    mounted: Boolean(valueEl && updatesEl),
    value,
    totalUpdates,
  };
});

export const counterIsNeverNegative = always(
  () => !counterReading.current.mounted || (Number.isInteger(counterReading.current.value) && counterReading.current.value >= 0),
);

export const totalUpdatesIsNeverNegative = always(
  () => !counterReading.current.mounted || (Number.isInteger(counterReading.current.totalUpdates) && counterReading.current.totalUpdates >= 0),
);
