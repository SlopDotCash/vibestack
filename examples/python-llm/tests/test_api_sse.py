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
    # spec/model.md, "Story: Train the micro-transformer"
    # spec/model.md, "Story: Save and load verified checkpoints"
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
            trainer = {"X-Actor-Role": "Trainer"}
            invalid_train = await client.post("/api/train/start", json={"steps": 11}, headers=trainer)
            assert invalid_train.status_code == 422
            assert (await client.get("/api/train/stream?steps=11", headers=trainer)).status_code == 422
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

            secret_token = "sk-nanoloom-live-987654"
            ok_key = await client.post(
                "/api/model/telemetry",
                json={"key": secret_token},
                headers={"X-Actor-Role": "Admin"},
            )
            assert ok_key.status_code == 200
            assert ok_key.json()["state"]["telemetryConfigured"] is True
            assert secret_token not in ok_key.text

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

            recorded = ctl.recorded_requests()
            assert len(recorded["metrics"]) == 4
            assert all(req["authenticated"] for req in recorded["requests"])
            assert secret_token not in json.dumps(recorded)

            with pytest.raises(PermissionError):
                await svc.save_checkpoint(role="Chatter")
            assert not list(tmp_path.glob("*.ckpt.json"))
            with pytest.raises(PermissionError):
                await svc.load_checkpoint(4, role="Chatter")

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
    # spec/tokenizer.md, "Story: Validate vocabulary and sampling parameters"
    # spec/chat.md, "Story: Stream a bounded chat generation"
    # spec/chat.md, "Story: Cancel generation or reset the chat session"
    svc = NanoLoomService(checkpoint_dir=tmp_path)
    app = create_app(service=svc)
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app),
        base_url="http://nanoloom.test",
    ) as client:
        before = await client.post(
            "/api/chat/stream",
            json={"prompt": "what is nanoloom", "maxTokens": 8},
            headers={"X-Actor-Role": "Chatter"},
        )
        assert before.status_code == 409
        assert (await client.post("/api/model/infer")).status_code == 409
        # spec/model.md, "Story: Save and load verified checkpoints"
        trainer = {"X-Actor-Role": "Trainer"}
        assert (await client.post("/api/checkpoints/save")).status_code == 403
        assert (await client.post("/api/checkpoints/save", headers=trainer)).status_code == 409
        assert not list(tmp_path.glob("*.ckpt.json"))

        tr = await client.post(
            "/api/train/start",
            json={"steps": 3},
            headers={"X-Actor-Role": "Trainer"},
        )
        assert tr.status_code == 200

        # spec/model.md, "Story: Serve inference and deliver redacted telemetry"
        # spec/model.md, "Story: Expose HTTP endpoints with role enforcement"
        queued = tr.json()["state"]["pendingTelemetry"]
        assert len(queued) == 3
        denied = await client.post("/api/telemetry/ack", headers={"X-Actor-Role": "Chatter"})
        assert denied.status_code == 403
        admin = {"X-Actor-Role": "Admin"}
        for index in (1, 2, 3):
            ack = await client.post("/api/telemetry/ack", headers=admin)
            assert ack.status_code == 200
            assert ack.json()["state"]["pendingTelemetry"] == queued[index:]
            assert ack.json()["state"]["deliveredTelemetry"] == index
        assert (await client.post("/api/telemetry/ack", headers=admin)).status_code == 409

        for field, value in (("tempMillis", 99), ("tempMillis", 2001), ("topK", 257), ("maxTokens", 33)):
            invalid = await client.post("/api/chat/stream", json={"prompt": "test", field: value})
            assert invalid.status_code == 422
        assert (await client.get("/api/model/state")).json()["state"]["inferenceCount"] == 0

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

        idx = await client.get("/")
        assert idx.status_code == 200
        assert "NanoLoom Studio" in idx.text

        assert 'data-quint="startGeneration"' in idx.text
        assert """data-story='spec/chat.md, "Story: Stream a bounded chat generation"'""" in idx.text

        start = await client.post(
            "/api/chat/events", json={"type": "startGeneration", "promptTokens": 2, "maxTokens": 4}
        )
        assert start.status_code == 200
        assert start.json()["state"]["phase"] == "Generating"
        previous = (await client.get("/api/chat/state")).json()
        refusal = await client.post("/api/chat/stream", json={"prompt": "overlap"})
        assert [event for event, _ in _parse_sse(refusal.text)] == ["error"]
        assert (await client.get("/api/chat/state")).json() == previous
        assert (await client.get("/api/model/state")).json()["state"]["inferenceCount"] == 1
        assert (await client.post("/api/chat/reset")).status_code == 409
        cancelled = await client.post("/api/chat/cancel")
        assert cancelled.status_code == 200
        assert cancelled.json()["state"]["phase"] == "Idle"
        assert cancelled.json()["state"]["cancelledCount"] == 1
        assert (await client.post("/api/chat/cancel")).status_code == 409
        assert (await client.get("/api/chat/state")).json()["state"] == cancelled.json()["state"]

        rst = await client.post("/api/chat/reset")
        assert rst.status_code == 200
        assert rst.json()["state"]["kvCacheLen"] == 0
        assert rst.json()["state"]["history"] == []
        assert (await client.post("/api/model/infer", headers=trainer)).status_code == 403
        inferred = await client.post("/api/model/infer", headers={"X-Actor-Role": "Chatter"})
        assert inferred.status_code == 200
        assert inferred.json()["state"]["inferenceCount"] == 2
        for prompt_tokens in (4, 5, 6, 7, 8):
            armed = await client.post(
                "/api/chat/events",
                json={"type": "startGeneration", "promptTokens": prompt_tokens, "maxTokens": 1},
            )
            assert armed.status_code == 200
            spent = await client.post(
                "/api/chat/events", json={"type": "streamToken", "tokenId": 6, "eos": False}
            )
            assert spent.status_code == 200
            assert spent.json()["state"]["phase"] == "Idle"
        final = (await client.get("/api/chat/state")).json()["state"]
        assert final["completedTurns"] == 5
        assert final["kvCacheLen"] == final["contextLen"] == 32
        assert [turn["tokenCount"] for turn in final["history"]] == [5, 1, 6, 1, 7, 1, 8, 1]
    svc.close()


@pytest.mark.asyncio
async def test_app_dir_endpoint_guards_origin_and_remote_clients(tmp_path: Path) -> None:
    # spec/model.md, "Story: Expose HTTP endpoints with role enforcement"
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
