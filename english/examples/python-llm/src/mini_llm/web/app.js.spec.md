# app.js

*Source: [examples/python-llm/src/mini_llm/web/app.js](../../../../../../examples/python-llm/src/mini_llm/web/app.js) · TypeScript · rev `eb63d0f5ec5d`*

## Behavior

### `(module top-level)`

spec/model.md, "Story: Train the micro-transformer" spec/model.md, "Story: Save and load verified checkpoints" spec/chat.md, "Story: Cancel generation or reset the chat session" spec/model.md, "Story: Expose HTTP endpoints with role enforcement" spec/chat.md, "Story: Stream a bounded chat generation"

- Calls `document.getElementById("model-phase")`.
- Calls `document.getElementById("step-count")`.
- Calls `document.getElementById("best-loss")`.
- Calls `document.getElementById("last-loss")`.
- Calls `document.getElementById("kv-cache")`.
- Calls `document.getElementById("ckpt-list")`.
- Calls `document.getElementById("loss-line")`.
- Calls `document.getElementById("transcript")`.
- Calls `document.getElementById("status-note")`.
- Calls `document.querySelector('[data-story][data-quint="startTraining"]')`.
- Calls `document.querySelector('[data-story][data-quint="saveCheckpoint"]')`.
- Calls `document.querySelector('[data-story][data-quint="resetChat"]')`.
- Calls `document.getElementById("send-btn")`.
- Calls `document.getElementById("prompt-input")`.
- Calls `document.querySelector('[data-story][data-quint="startGeneration"]')`.
- Sets the model phase to "Untrained".
- Sets the busy to false.
- Sets the loss points to an empty list.
- Helper **`syncButtons()`:**
  - Sets the ready to modelPhase === "Ready.
  - Updates `trainBtn.disabled = busy || modelPhase === "Training"`.
  - Updates `ckptBtn.disabled = busy || !ready`.
  - Updates `sendBtn.disabled = busy || !ready || promptInput.value.trim() === ""`.
  - Updates `resetBtn.disabled = busy`.
- Helper **`renderLossChart()`:**
  - When the loss points' length is missing:
    - Calls `lossLineEl.setAttribute("points", "")`.
    - Updates `lastLossEl.textContent = "—"`.
    - Returns.
  - Extracts each item's loss from the loss points.
  - Calls `Math.min(...vals)`.
  - Calls `Math.max(...vals)`.
  - Takes the larger of `maxV - minV` and `0.05`.
  - Sets `w` to 310.
  - Sets `h` to 84.
  - Transforms each item of the vals.
  - Calls `lossLineEl.setAttribute("points", pts.join(" "))`.
  - Updates `lastLossEl.textContent = vals[vals.length - 1].toFixed(3)`.
- Helper **`renderModel(payload)`:**
  - Sets the st to the payload's state.
  - Updates the model phase to the st's phase.
  - Updates `phaseEl.textContent = st.phase`.
  - Calls `phaseEl.setAttribute("data-phase", st.phase)`.
  - Updates `stepEl.textContent = `Steps: ${st.stepCount}``.
  - Updates `bestLossEl.textContent = st.stepCount > 0 ? `Best Loss: ${(st.bestLossBp / 10000).to…`.
  - When the payload's loss history is an array:
    - Updates the loss points to the payload's loss history.
    - Calls `renderLossChart()`.
  - Updates `ckptListEl.innerHTML = ""`.
  - Sets the ckpts to the st's checkpoints when the st's checkpoints is an array, otherwise an empty list.
  - When the ckpts' length is missing:
    - Calls `document.createElement("li")`.
    - Updates `li.className = "muted"`.
    - Updates `li.textContent = "No checkpoints saved yet."`.
    - Calls `ckptListEl.appendChild(li)`.
  - Otherwise:
    - Walks through each step in the ckpts:
      - Calls `document.createElement("li")`.
      - Updates `li.textContent = `Step ${step} (verified SHA-256)``.
      - Calls `ckptListEl.appendChild(li)`.
  - Calls `syncButtons()`.
- Helper **`renderChat(payload)`:**
  - Sets the st to the payload's state.
  - Updates `kvEl.textContent = `KV: ${st.kvCacheLen}/${st.contextLen}``.
  - Sets the items to the payload's transcript when the payload's transcript is an array, otherwise an empty list.
  - Updates `transcriptEl.innerHTML = ""`.
  - When the items' length is missing:
    - Calls `document.createElement("p")`.
    - Updates `p.className = "muted"`.
    - Updates `p.textContent = modelPhase === "Ready" ? "Model ready. Send a prompt to str…`.
    - Calls `transcriptEl.appendChild(p)`.
    - Returns.
  - Walks through each message in the items:
    - Calls `document.createElement("div")`.
    - Updates `div.className = `msg ${msg.role}``.
    - Updates `div.textContent = msg.text`.
    - Calls `transcriptEl.appendChild(div)`.
- Helper **`refreshAll()`:**
  - Tries the following:
    - Runs `fetch("/api/model/state")` and `fetch("/api/chat/state")` concurrently.
    - If `mRes.ok`, calls `renderModel(await mRes.json())`.
    - If `cRes.ok`, calls `renderChat(await cRes.json())`.
    If `error (err)` occurs:
      - Updates `statusEl.textContent = `Refresh failed: ${err}``.
- Helper **`trainBtn.addEventListener("click")`:**
  - Returns if the busy exists.
  - Updates the busy to true.
  - Updates `statusEl.textContent = "Training 5 steps..."`.
  - Calls `syncButtons()`.
  - Runs with guaranteed cleanup:
    - Awaits `fetch("/api/train/start", { method: "POST", headers: { "Content-Type": "application/jso…`.
    - When the response's ok is missing:
      - Updates `statusEl.textContent = `Training refused (${res.status})``.
    - Otherwise:
      - Awaits `res.json()`.
      - If the data's frames is an array, updates the loss points to `lossPoints.concat(data.frames).slice(-120)`.
      - Updates `statusEl.textContent = `Training complete at step ${data.state.stepCount}.``.
    - Awaits `refreshAll()`.
    Always afterwards:
      - Updates the busy to false.
      - Calls `syncButtons()`.
- Helper **`ckptBtn.addEventListener("click")`:**
  - Returns if the busy exists.
  - Updates the busy to true.
  - Updates `statusEl.textContent = "Saving atomic SHA-256 checkpoint..."`.
  - Calls `syncButtons()`.
  - Runs with guaranteed cleanup:
    - Awaits `fetch("/api/checkpoints/save", { method: "POST", headers: { "X-Actor-Role": "Trainer" }…`.
    - When `res.ok`:
      - Awaits `res.json()`.
      - Updates `statusEl.textContent = `Saved step ${data.checkpoint.step} (${data.checkpoint.sha2…`.
    - Otherwise:
      - Updates `statusEl.textContent = `Checkpoint refused (${res.status}).``.
    - Awaits `refreshAll()`.
    Always afterwards:
      - Updates the busy to false.
      - Calls `syncButtons()`.
- Helper **`resetBtn.addEventListener("click")`:**
  - Returns if the busy exists.
  - Updates the busy to true.
  - Calls `syncButtons()`.
  - Runs with guaranteed cleanup:
    - Awaits `fetch("/api/chat/reset", { method: "POST" })`.
    - Updates `statusEl.textContent = res.ok ? "Chat session reset." : `Reset refused (${res.stat…`.
    - Awaits `refreshAll()`.
    Always afterwards:
      - Updates the busy to false.
      - Calls `syncButtons()`.
- Calls `promptInput.addEventListener("input", () => syncButtons())`.
- Helper **`chatForm.addEventListener("submit")`:**
  - Calls `evt.preventDefault()`.
  - Trims whitespace from `promptInput.value`.
  - Returns if the text is missing or the busy exists or the model phase is not "Ready".
  - Updates the busy to true.
  - Updates `promptInput.value = ""`.
  - Updates `statusEl.textContent = "Streaming tokens..."`.
  - Calls `syncButtons()`.
  - Runs with guaranteed cleanup:
    - Awaits `fetch("/api/chat/stream", { method: "POST", headers: { "Content-Type": "application/jso…`.
    - When the response's ok is missing:
      - Updates `statusEl.textContent = `Chat refused (${res.status}).``.
    - Otherwise:
      - Awaits `res.text()`.
      - When `/^event: error$/m.test(events)`:
        - Updates `statusEl.textContent = "Chat refused. Try again when the current generation finish…`.
      - Otherwise:
        - Updates `statusEl.textContent = /^event: done$/m.test(events) ? "Stream complete." : "Strea…`.
    - Awaits `refreshAll()`.
    Always afterwards:
      - Updates the busy to false.
      - Calls `syncButtons()`.
- Reads `void refreshAll()`.

*Source: [app.js:6–220](../../../../../../examples/python-llm/src/mini_llm/web/app.js#L6-L220)*
