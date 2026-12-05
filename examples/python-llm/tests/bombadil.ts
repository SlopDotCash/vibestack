// spec/model.md, "Story: Expose HTTP endpoints with role enforcement"
// spec/chat.md, "Story: Stream a bounded chat generation"
import { always } from "@antithesishq/bombadil";
import { extract } from "@antithesishq/bombadil/browser";
export * from "@antithesishq/bombadil/browser/defaults";

const controlsRespectModelPhase = extract(({ document }) => {
  const badge = document.querySelector<HTMLElement>("#model-phase");
  const ckptBtn = document.querySelector<HTMLButtonElement>("#ckpt-btn");
  const sendBtn = document.querySelector<HTMLButtonElement>("#send-btn");
  const promptInput = document.querySelector<HTMLInputElement>("#prompt-input");
  if (!badge || !ckptBtn || !sendBtn || !promptInput) return true;
  const phase = badge.getAttribute("data-phase") ?? "";
  if (phase !== "Ready") {
    return ckptBtn.disabled && sendBtn.disabled;
  }
  return promptInput.value.trim() !== "" || sendBtn.disabled;
});

/** Checkpoint save and chat send stay disabled until the model is Ready (and prompt is non-blank). */
export const controlsAlwaysRespectPhase = always(() => controlsRespectModelPhase.current);
