# spec/chat.md, "Story: Stream a bounded chat generation"
# spec/chat.md, "Story: Cancel generation or reset the chat session"
from __future__ import annotations

from pathlib import Path
import sys
from typing import Any

_ROOT = Path(__file__).resolve().parents[2]
for _p in (str(_ROOT), str(_ROOT / "src")):
    if _p not in sys.path:
        sys.path.insert(0, _p)

import httpx  # noqa: E402 -- sys.path bootstrap before local imports

from gen._conformance import Outcome, run_async_driver  # noqa: E402 -- sys.path bootstrap
from mini_llm.server import create_app  # noqa: E402 -- sys.path bootstrap
from mini_llm.service import NanoLoomService  # noqa: E402 -- sys.path bootstrap


class ChatConformanceDriver:
    """JSONL v2 conformance driver routing chat events through FastAPI + NanoLoomService."""

    def __init__(self) -> None:
        self._service: NanoLoomService | None = None
        self._client: httpx.AsyncClient | None = None
        self._last_out: list[dict[str, Any]] = []

    async def reset(self, keys: list[str] | None = None) -> dict[str, Any]:
        _ = keys
        if self._service is None or self._client is None:
            self._service = NanoLoomService()
            app = create_app(service=self._service)
            self._client = httpx.AsyncClient(
                transport=httpx.ASGITransport(app=app),
                base_url="http://nanoloom.test",
            )
        else:
            self._service.reset_machines()
        self._last_out = []
        return await self.observe("default")

    async def dispatch(self, key: str, event: dict[str, Any], by: Any = None) -> Outcome:
        return await self._post(event, by)

    async def _post(self, event: Any, by: Any) -> Outcome:
        _ = by
        assert self._client is not None
        resp = await self._client.post("/api/chat/events", json=event)
        if resp.status_code == 200:
            payload: dict[str, Any] = resp.json()
            self._last_out = list(payload.get("out", []))
            return "accepted"
        if resp.status_code not in (403, 409, 422):
            resp.raise_for_status()
        self._last_out = []
        return "refused"

    async def receive(self, key: str, raw: Any, by: Any = None) -> Outcome:
        return await self._post(raw, by)

    async def observe(self, key: str) -> dict[str, Any]:
        _ = key
        assert self._client is not None
        resp = await self._client.get("/api/chat/state")
        resp.raise_for_status()
        state: dict[str, Any] = resp.json()["state"]
        return state

    async def observe_output(self, key: str) -> list[dict[str, Any]]:
        _ = key
        return list(self._last_out)

    async def close(self) -> None:
        if self._client is not None:
            await self._client.aclose()
            self._client = None
        if self._service is not None:
            self._service.close()
            self._service = None


if __name__ == "__main__":
    run_async_driver(ChatConformanceDriver())
