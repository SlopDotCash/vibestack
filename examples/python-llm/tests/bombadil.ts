// spec/model.md, "Story: Train the micro-transformer"
// spec/model.md, "Story: Save and load verified checkpoints"
// spec/chat.md, "Story: Cancel generation or reset the chat session"
// spec/model.md, "Story: Expose HTTP endpoints with role enforcement"
// spec/chat.md, "Story: Stream a bounded chat generation"
import { always } from "@antithesishq/bombadil";
import { extract } from "@antithesishq/bombadil/browser";
export * from "@antithesishq/bombadil/browser/defaults";

const controlsRespectModelPhase = extract(({ document }) => {
  const badge = document.querySelector<HTMLElement>("#model-phase");
  if (!badge) return document.readyState !== "complete" || document.URL === "about:blank";
  const ckptBtn = document.querySelector<HTMLButtonElement>('#ckpt-btn[data-story][data-quint="saveCheckpoint"]');
  const start = document.querySelector('#train-btn[data-story][data-quint="startTraining"]');
  const form = document.querySelector('#chat-form[data-story][data-quint="startGeneration"]');
  const reset = document.querySelector('#reset-chat-btn[data-story][data-quint="resetChat"]');
  const sendBtn = document.querySelector<HTMLButtonElement>("#send-btn");
  const promptInput = document.querySelector<HTMLInputElement>("#prompt-input");
  if (!ckptBtn || !start || !form || !reset || !sendBtn || !promptInput) return false;
  const phase = badge.getAttribute("data-phase") ?? "";
  if (phase !== "Ready") {
    return ckptBtn.disabled && sendBtn.disabled;
  }
  return promptInput.value.trim() !== "" || sendBtn.disabled;
});

/** Checkpoint save and chat send stay disabled until the model is Ready (and prompt is non-blank). */
export const controlsAlwaysRespectPhase = always(() => controlsRespectModelPhase.current);
