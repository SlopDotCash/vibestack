# spec/model.md, "Story: Save and load verified checkpoints"
# spec/chat.md, "Story: Cancel generation or reset the chat session"
# spec/model.md, "Story: Train the micro-transformer"
# spec/chat.md, "Story: Stream a bounded chat generation"
from __future__ import annotations

from textual.app import App, ComposeResult
from textual.containers import Horizontal, Vertical
from textual.widgets import Button, Footer, Header, Input, RichLog, Sparkline, Static

from .service import NanoLoomService


class NanoLoomApp(App[None]):
    """Textual TUI for NanoLoom training, checkpoints, and streaming chat."""

    TITLE = "NanoLoom Micro-LLM Console"
    CSS = """
    Screen {
      layout: vertical;
    }
    #metrics-bar {
      height: 3;
      padding: 0 2;
      content-align: left middle;
      background: $panel;
    }
    #body {
      height: 1fr;
    }
    #train-pane {
      width: 40;
      border: round $primary;
      padding: 1;
    }
    #chat-pane {
      width: 1fr;
      border: round $accent;
      padding: 1;
    }
    #loss-sparkline {
      height: 5;
      margin: 1 0;
    }
    #chat-log {
      height: 1fr;
      border: solid $surface-lighten-1;
      margin-bottom: 1;
    }
    #controls {
      height: auto;
      margin-bottom: 1;
    }
    #chat-controls {
      height: 3;
    }
    #chat-input {
      width: 1fr;
    }
    """

    def __init__(self, service: NanoLoomService | None = None) -> None:
        super().__init__()
        self._owns_service = service is None
        self.service = service or NanoLoomService()
        self._loss_values: list[float] = []

    def compose(self) -> ComposeResult:
        yield Header()
        yield Static("Phase: Untrained | Steps: 0 | Best Loss: — | KV: 0/32", id="metrics-bar")
        with Horizontal(id="body"):
            with Vertical(id="train-pane"):
                yield Static("Training & Checkpoints", id="train-title")
                with Horizontal(id="controls"):
                    yield Button("Train 5", id="btn-train", variant="primary")
                    yield Button("Save Ckpt", id="btn-ckpt", variant="success")
                yield Sparkline([], id="loss-sparkline")
                yield Static("Checkpoints: none", id="ckpt-summary")
            with Vertical(id="chat-pane"):
                yield RichLog(id="chat-log", highlight=False, markup=False)
                with Horizontal(id="chat-controls"):
                    yield Input(placeholder="Ask NanoLoom...", id="chat-input")
                    yield Button("Send", id="btn-send", variant="primary")
                    yield Button("Reset", id="btn-reset")
        yield Footer()

    async def on_mount(self) -> None:
        await self._refresh_status()

    def on_unmount(self) -> None:
        if self._owns_service:
            self.service.close()

    async def _refresh_status(self) -> None:
        m = await self.service.model_state()
        c = await self.service.chat_state()
        best = f"{m.bestLossBp / 10000:.3f}" if m.stepCount > 0 else "—"
        bar = self.query_one("#metrics-bar", Static)
        bar.update(
            f"Phase: {m.phase} | Steps: {m.stepCount} | Best Loss: {best} | KV: {c.kvCacheLen}/{c.contextLen}"
        )
        ckpts = sorted(m.checkpoints)
        ckpt_widget = self.query_one("#ckpt-summary", Static)
        ckpt_widget.update(f"Checkpoints: {', '.join(str(s) for s in ckpts)}" if ckpts else "Checkpoints: none")
        spark = self.query_one("#loss-sparkline", Sparkline)
        spark.data = list(self._loss_values)

    async def on_button_pressed(self, event: Button.Pressed) -> None:
        btn_id = event.button.id
        if btn_id == "btn-train":
            await self._run_train(5)
        elif btn_id == "btn-ckpt":
            await self._run_save_checkpoint()
        elif btn_id == "btn-send":
            await self._run_send_prompt()
        elif btn_id == "btn-reset":
            await self._run_reset_chat()

    async def on_input_submitted(self, event: Input.Submitted) -> None:
        if event.input.id == "chat-input":
            await self._run_send_prompt()

    async def _run_train(self, steps: int) -> None:
        log = self.query_one("#chat-log", RichLog)
        try:
            async for frame in self.service.train_batch(steps, role="Trainer"):
                self._loss_values.append(float(frame["loss"]))
                await self._refresh_status()
            m = await self.service.model_state()
            log.write(f"[train] finished step {m.stepCount}, best loss {m.bestLossBp / 10000:.4f}")
        except (PermissionError, ValueError, RuntimeError) as exc:
            log.write(f"[train-error] {exc}")

    async def _run_save_checkpoint(self) -> None:
        log = self.query_one("#chat-log", RichLog)
        try:
            _state, saved = await self.service.save_checkpoint(role="Trainer")
            log.write(f"[ckpt] saved step {saved.step} sha256={saved.sha256[:12]}")
            await self._refresh_status()
        except (PermissionError, ValueError) as exc:
            log.write(f"[ckpt-error] {exc}")

    async def _run_send_prompt(self) -> None:
        inp = self.query_one("#chat-input", Input)
        log = self.query_one("#chat-log", RichLog)
        prompt = inp.value.strip()
        if not prompt:
            return
        inp.value = ""
        log.write(f"You: {prompt}")
        pieces: list[str] = []
        try:
            async for chunk in self.service.stream_chat(prompt, role="Chatter", max_tokens=12):
                piece = str(chunk["piece"])
                if piece:
                    pieces.append(piece)
            reply = "".join(pieces).strip() or "(eos)"
            log.write(f"NanoLoom: {reply}")
        except (PermissionError, ValueError) as exc:
            log.write(f"[chat-error] {exc}")
        await self._refresh_status()

    async def _run_reset_chat(self) -> None:
        log = self.query_one("#chat-log", RichLog)
        try:
            await self.service.reset_chat()
            log.clear()
            log.write("[chat] session reset")
            await self._refresh_status()
        except ValueError as exc:
            log.write(f"[chat-error] {exc}")


def main() -> None:
    NanoLoomApp().run()


if __name__ == "__main__":
    main()
