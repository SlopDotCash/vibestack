// spec/model.md, "Story: Train the micro-transformer"
// spec/model.md, "Story: Save and load verified checkpoints"
// spec/chat.md, "Story: Cancel generation or reset the chat session"
// spec/model.md, "Story: Expose HTTP endpoints with role enforcement"
// spec/chat.md, "Story: Stream a bounded chat generation"
(() => {
  const phaseEl = document.getElementById("model-phase");
  const stepEl = document.getElementById("step-count");
  const bestLossEl = document.getElementById("best-loss");
  const lastLossEl = document.getElementById("last-loss");
  const kvEl = document.getElementById("kv-cache");
  const ckptListEl = document.getElementById("ckpt-list");
  const lossLineEl = document.getElementById("loss-line");
  const transcriptEl = document.getElementById("transcript");
  const statusEl = document.getElementById("status-note");

  const trainBtn = document.querySelector('[data-story][data-quint="startTraining"]');
  const ckptBtn = document.querySelector('[data-story][data-quint="saveCheckpoint"]');
  const resetBtn = document.querySelector('[data-story][data-quint="resetChat"]');
  const sendBtn = document.getElementById("send-btn");
  const promptInput = document.getElementById("prompt-input");
  const chatForm = document.querySelector('[data-story][data-quint="startGeneration"]');

  let modelPhase = "Untrained";
  let busy = false;
  let lossPoints = [];

  function syncButtons() {
    const ready = modelPhase === "Ready";
    trainBtn.disabled = busy || modelPhase === "Training";
    ckptBtn.disabled = busy || !ready;
    sendBtn.disabled = busy || !ready || promptInput.value.trim() === "";
    resetBtn.disabled = busy;
  }

  function renderLossChart() {
    if (!lossPoints.length) {
      lossLineEl.setAttribute("points", "");
      lastLossEl.textContent = "—";
      return;
    }
    const vals = lossPoints.map((p) => p.loss);
    const minV = Math.min(...vals);
    const maxV = Math.max(...vals);
    const span = Math.max(maxV - minV, 0.05);
    const w = 310;
    const h = 84;
    const pts = vals.map((v, i) => {
      const x = vals.length === 1 ? 5 : 5 + (i / (vals.length - 1)) * w;
      const y = 6 + (1 - (v - minV) / span) * h;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    lossLineEl.setAttribute("points", pts.join(" "));
    lastLossEl.textContent = vals[vals.length - 1].toFixed(3);
  }

  function renderModel(payload) {
    const st = payload.state;
    modelPhase = st.phase;
    phaseEl.textContent = st.phase;
    phaseEl.setAttribute("data-phase", st.phase);
    stepEl.textContent = `Steps: ${st.stepCount}`;
    bestLossEl.textContent = st.stepCount > 0 ? `Best Loss: ${(st.bestLossBp / 10000).toFixed(3)}` : "Best Loss: —";

    if (Array.isArray(payload.lossHistory)) {
      lossPoints = payload.lossHistory;
      renderLossChart();
    }

    ckptListEl.innerHTML = "";
    const ckpts = Array.isArray(st.checkpoints) ? st.checkpoints : [];
    if (!ckpts.length) {
      const li = document.createElement("li");
      li.className = "muted";
      li.textContent = "No checkpoints saved yet.";
      ckptListEl.appendChild(li);
    } else {
      for (const step of ckpts) {
        const li = document.createElement("li");
        li.textContent = `Step ${step} (verified SHA-256)`;
        ckptListEl.appendChild(li);
      }
    }
    syncButtons();
  }

  function renderChat(payload) {
    const st = payload.state;
    kvEl.textContent = `KV: ${st.kvCacheLen}/${st.contextLen}`;
    const items = Array.isArray(payload.transcript) ? payload.transcript : [];
    transcriptEl.innerHTML = "";
    if (!items.length) {
      const p = document.createElement("p");
      p.className = "muted";
      p.textContent = modelPhase === "Ready"
        ? "Model ready. Send a prompt to stream tokens."
        : "Train the model first to unlock autoregressive SSE token streaming.";
      transcriptEl.appendChild(p);
      return;
    }
    for (const msg of items) {
      const div = document.createElement("div");
      div.className = `msg ${msg.role}`;
      div.textContent = msg.text;
      transcriptEl.appendChild(div);
    }
  }

  async function refreshAll() {
    try {
      const [mRes, cRes] = await Promise.all([
        fetch("/api/model/state"),
        fetch("/api/chat/state"),
      ]);
      if (mRes.ok) renderModel(await mRes.json());
      if (cRes.ok) renderChat(await cRes.json());
    } catch (err) {
      statusEl.textContent = `Refresh failed: ${err}`;
    }
  }

  trainBtn.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    statusEl.textContent = "Training 5 steps...";
    syncButtons();
    try {
      const res = await fetch("/api/train/start", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Actor-Role": "Trainer" },
        body: JSON.stringify({ steps: 5 }),
      });
      if (!res.ok) {
        statusEl.textContent = `Training refused (${res.status})`;
      } else {
        const data = await res.json();
        if (Array.isArray(data.frames)) {
          lossPoints = lossPoints.concat(data.frames).slice(-120);
        }
        statusEl.textContent = `Training complete at step ${data.state.stepCount}.`;
      }
      await refreshAll();
    } finally {
      busy = false;
      syncButtons();
    }
  });

  ckptBtn.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    statusEl.textContent = "Saving atomic SHA-256 checkpoint...";
    syncButtons();
    try {
      const res = await fetch("/api/checkpoints/save", {
        method: "POST",
        headers: { "X-Actor-Role": "Trainer" },
      });
      if (res.ok) {
        const data = await res.json();
        statusEl.textContent = `Saved step ${data.checkpoint.step} (${data.checkpoint.sha256.slice(0, 12)}...).`;
      } else {
        statusEl.textContent = `Checkpoint refused (${res.status}).`;
      }
      await refreshAll();
    } finally {
      busy = false;
      syncButtons();
    }
  });

  resetBtn.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    syncButtons();
    try {
      const res = await fetch("/api/chat/reset", { method: "POST" });
      statusEl.textContent = res.ok ? "Chat session reset." : `Reset refused (${res.status}).`;
      await refreshAll();
    } finally {
      busy = false;
      syncButtons();
    }
  });

  promptInput.addEventListener("input", () => syncButtons());

  chatForm.addEventListener("submit", async (evt) => {
    evt.preventDefault();
    const text = promptInput.value.trim();
    if (!text || busy || modelPhase !== "Ready") return;
    busy = true;
    promptInput.value = "";
    statusEl.textContent = "Streaming tokens...";
    syncButtons();
    try {
      const res = await fetch("/api/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Actor-Role": "Chatter" },
        body: JSON.stringify({ prompt: text, maxTokens: 16 }),
      });
      if (!res.ok) {
        statusEl.textContent = `Chat refused (${res.status}).`;
      } else {
        const events = await res.text();
        if (/^event: error$/m.test(events)) {
          statusEl.textContent = "Chat refused. Try again when the current generation finishes.";
        } else {
          statusEl.textContent = /^event: done$/m.test(events) ? "Stream complete." : "Stream interrupted.";
        }
      }
      await refreshAll();
    } finally {
      busy = false;
      syncButtons();
    }
  });

  void refreshAll();
})();
