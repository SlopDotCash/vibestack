# spec/model.md, "Story: Train the micro-transformer"
# spec/model.md, "Story: Save and load verified checkpoints"
# spec/model.md, "Story: Serve inference and deliver redacted telemetry"
# spec/model.md, "Story: Expose HTTP endpoints with role enforcement"
# spec/chat.md, "Story: Stream a bounded chat generation"
# spec/chat.md, "Story: Cancel generation or reset the chat session"
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import httpx
import pytest

from emulators.telemetry_emulator import TelemetryEmulatorServer
from gen._emulate import EmulateClient
from mini_llm.server import create_app
from mini_llm.service import NanoLoomService


def _parse_sse(raw: str) -> list[tuple[str, dict[str, Any]]]:
    events: list[tuple[str, dict[str, Any]]] = []
    cur_event = "message"
    for line in raw.splitlines():
        if line.startswith("event: "):
            cur_event = line.removeprefix("event: ").strip()
        elif line.startswith("data: "):
            events.append((cur_event, json.loads(line.removeprefix("data: "))))
    return events


@pytest.mark.asyncio
async def test_api_training_rbac_checkpoints_and_telemetry_emulator(tmp_path: Path) -> None:
    # spec/model.md, "Story: Expose HTTP endpoints with role enforcement"
    # spec/model.md, "Story: Serve inference and deliver redacted telemetry"
    with TelemetryEmulatorServer() as emulator:
        ctl = EmulateClient(emulator.base_url, namespace="test-run")
        ctl.reset()

        svc = NanoLoomService(checkpoint_dir=tmp_path, telemetry_base_url=emulator.base_url)
        app = create_app(service=svc)
        async with httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app),
            base_url="http://nanoloom.test",
        ) as client:
            # RBAC: Chatter cannot start training; Trainer cannot configure telemetry key.
            denied_train = await client.post(
                "/api/train/start",
                json={"steps": 2},
                headers={"X-Actor-Role": "Chatter"},
            )
            assert denied_train.status_code == 403

            denied_key = await client.post(
                "/api/model/telemetry",
                json={"key": "secret-key-xyz"},
                headers={"X-Actor-Role": "Trainer"},
            )
            assert denied_key.status_code == 403

            # Admin configures secret telemetry key; public state never exposes raw key.
            secret_token = "sk-nanoloom-live-987654"
            ok_key = await client.post(
                "/api/model/telemetry",
                json={"key": secret_token},
                headers={"X-Actor-Role": "Admin"},
            )
            assert ok_key.status_code == 200
            assert ok_key.json()["state"]["telemetryConfigured"] is True
            assert secret_token not in ok_key.text

            # Trainer runs 4 steps via SSE stream.
            sse_resp = await client.get(
                "/api/train/stream?steps=4",
                headers={"X-Actor-Role": "Trainer"},
            )
            assert sse_resp.status_code == 200
            sse_events = _parse_sse(sse_resp.text)
            step_events = [data for name, data in sse_events if name == "step"]
            assert len(step_events) == 4
            assert step_events[-1]["phase"] == "Ready"
            assert step_events[-1]["stepCount"] == 4

            # Verify loopback emulator recorded 4 authenticated deliveries and redacted secret.
            recorded = ctl.recorded_requests()
            assert len(recorded["metrics"]) == 4
            assert all(req["authenticated"] for req in recorded["requests"])
            assert secret_token not in json.dumps(recorded)

            # Save and reload atomic SHA-256 checkpoint.
            saved_resp = await client.post(
                "/api/checkpoints/save",
                headers={"X-Actor-Role": "Trainer"},
            )
            assert saved_resp.status_code == 200
            assert 4 in saved_resp.json()["state"]["checkpoints"]

            load_resp = await client.post(
                "/api/checkpoints/load",
                json={"ckptStep": 4},
                headers={"X-Actor-Role": "Admin"},
            )
            assert load_resp.status_code == 200
            assert load_resp.json()["state"]["phase"] == "Ready"
        svc.close()


@pytest.mark.asyncio
async def test_api_chat_sse_streaming_and_reset(tmp_path: Path) -> None:
    # spec/chat.md, "Story: Stream a bounded chat generation"
    # spec/chat.md, "Story: Cancel generation or reset the chat session"
    svc = NanoLoomService(checkpoint_dir=tmp_path)
    app = create_app(service=svc)
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app),
        base_url="http://nanoloom.test",
    ) as client:
        # Untrained model refuses chat.
        before = await client.post(
            "/api/chat/stream",
            json={"prompt": "what is nanoloom", "maxTokens": 8},
            headers={"X-Actor-Role": "Chatter"},
        )
        assert before.status_code == 409

        # Train 3 steps, then stream chat tokens over SSE.
        tr = await client.post(
            "/api/train/start",
            json={"steps": 3},
            headers={"X-Actor-Role": "Trainer"},
        )
        assert tr.status_code == 200

        chat_resp = await client.post(
            "/api/chat/stream",
            json={"prompt": "what proves safety", "maxTokens": 10, "seed": 7},
            headers={"X-Actor-Role": "Chatter"},
        )
        assert chat_resp.status_code == 200
        events = _parse_sse(chat_resp.text)
        tok_events = [data for name, data in events if name == "token"]
        done_events = [data for name, data in events if name == "done"]
        assert 1 <= len(tok_events) <= 10
        assert len(done_events) == 1
        assert done_events[0]["chat"]["phase"] == "Idle"
        assert done_events[0]["chat"]["completedTurns"] == 1
        assert done_events[0]["model"]["inferenceCount"] == 1

        # Web console HTML + static assets load cleanly.
        idx = await client.get("/")
        assert idx.status_code == 200
        assert "NanoLoom Studio" in idx.text

        # Reset clears history and KV cache.
        rst = await client.post("/api/chat/reset")
        assert rst.status_code == 200
        assert rst.json()["state"]["kvCacheLen"] == 0
        assert rst.json()["state"]["history"] == []
    svc.close()


@pytest.mark.asyncio
async def test_app_dir_endpoint_guards_origin_and_remote_clients(tmp_path: Path) -> None:
    svc = NanoLoomService(checkpoint_dir=tmp_path)
    app = create_app(service=svc)
    try:
        async with httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app, client=("127.0.0.1", 1234)),
            base_url="http://127.0.0.1:8000",
        ) as client:
            ok_resp = await client.get("/__vibestack/app-dir")
            assert ok_resp.status_code == 200
            payload = ok_resp.json()
            assert payload["name"] == "mini-llm"
            assert payload["lang"] == "python"
            assert Path(payload["root"]).name == "python-llm"

            origin_resp = await client.get(
                "/__vibestack/app-dir",
                headers={"Origin": "http://evil.example"},
            )
            assert origin_resp.status_code == 404

            cross_site_resp = await client.get(
                "/__vibestack/app-dir",
                headers={"Sec-Fetch-Site": "cross-site"},
            )
            assert cross_site_resp.status_code == 404

        async with httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app, client=("198.51.100.1", 4321)),
            base_url="http://127.0.0.1:8000",
        ) as remote_client:
            remote_resp = await remote_client.get("/__vibestack/app-dir")
            assert remote_resp.status_code == 404
    finally:
        svc.close()
