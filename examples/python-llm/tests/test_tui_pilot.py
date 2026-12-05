# spec/model.md, "Story: Train the micro-transformer"
# spec/model.md, "Story: Save and load verified checkpoints"
# spec/chat.md, "Story: Stream a bounded chat generation"
# spec/chat.md, "Story: Cancel generation or reset the chat session"
from __future__ import annotations

from pathlib import Path

import pytest
from textual.widgets import Input, Static

from mini_llm.service import NanoLoomService
from mini_llm.tui import NanoLoomApp


@pytest.mark.asyncio
async def test_tui_pilot_train_checkpoint_chat_and_reset(tmp_path: Path) -> None:
    # spec/model.md, "Story: Train the micro-transformer"
    # spec/chat.md, "Story: Stream a bounded chat generation"
    svc = NanoLoomService(checkpoint_dir=tmp_path)
    app = NanoLoomApp(service=svc)

    async with app.run_test(size=(120, 36)) as pilot:
        bar = app.query_one("#metrics-bar", Static)
        assert "Phase: Untrained" in str(bar.render())

        await pilot.click("#btn-train")
        await pilot.pause()
        m_state = await svc.model_state()
        assert m_state.phase == "Ready"
        assert m_state.stepCount == 5
        assert "Phase: Ready" in str(bar.render())

        await pilot.click("#btn-ckpt")
        await pilot.pause()
        m_state = await svc.model_state()
        assert 5 in m_state.checkpoints

        chat_input = app.query_one("#chat-input", Input)
        chat_input.value = "what is nanoloom"
        await pilot.click("#btn-send")
        await pilot.pause()
        c_state = await svc.chat_state()
        assert c_state.completedTurns == 1
        assert c_state.phase == "Idle"
        assert c_state.kvCacheLen > 0

        await pilot.click("#btn-reset")
        await pilot.pause()
        c_state = await svc.chat_state()
        assert c_state.kvCacheLen == 0
        assert len(c_state.history) == 0

    svc.close()
