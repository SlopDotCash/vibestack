import type { ScaffoldPlan } from "../plan.ts";
import { COUNTER_SPEC_INDEX_MD, COUNTER_SPEC_MD, baseCheckWorkflow, json, toIdent, writeFiles } from "./shared.ts";

export function buildPythonPyproject(projectName: string, pkgName = toIdent(projectName)): string {
  return `[project]
name = "${projectName}"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = [
  "pydantic>=2.10",
]

[dependency-groups]
dev = [
  "pytest>=8.3.0",
  "pytest-xdist>=3.6.0",
  "hypothesis>=6.122.0",
  "pyright>=1.1.390",
  "ruff>=0.9.0",
]

[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[tool.hatch.build.targets.wheel]
packages = ["src/${pkgName}"]

[tool.pytest.ini_options]
pythonpath = [".", "src"]
testpaths = ["tests"]

[tool.ruff]
line-length = 100
target-version = "py312"

[tool.ruff.lint]
select = ["E", "F", "W", "I", "B", "S", "UP", "SIM", "T20", "BLE", "ARG", "RUF", "C901"]

[tool.ruff.lint.isort]
known-first-party = ["gen", "${pkgName}"]

[tool.ruff.lint.per-file-ignores]
"tests/**" = ["S101"]
"tests/drivers/**" = ["E402"]

[tool.pyright]
include = ["src", "tests", "gen"]
venvPath = "."
venv = ".venv"
typeCheckingMode = "strict"
extraPaths = [".", "src"]
reportUnnecessaryTypeIgnoreComment = "error"
`;
}

export function buildPythonCounterInit(): string {
  return `from .service import CounterService\n\n__all__ = ["CounterService"]\n`;
}

export function buildPythonCounterService(): string {
  return `# spec/counter/index.md, "Story: Count up"
from __future__ import annotations

import sys

from gen.counter import Counter, Event_increment, Event_reset
from gen.counter_machine import Err, Machine, MachineError, Ok, Result


class CounterService:
    def __init__(self) -> None:
        self._machine = Machine()

    def state(self) -> Counter:
        current: Counter = self._machine.get()
        return current

    def increment(self, amount: int) -> Result[Counter, MachineError]:
        res = self._machine.send(Event_increment(amount=amount))
        if isinstance(res, Err):
            return res
        return Ok(res.value.state)

    def reset(self) -> Result[Counter, MachineError]:
        res = self._machine.send(Event_reset())
        if isinstance(res, Err):
            return res
        return Ok(res.value.state)

    def receive(self, raw: object) -> Result[Counter, MachineError]:
        res = self._machine.receive(raw)
        if isinstance(res, Err):
            return res
        return Ok(res.value.state)

    def receive_accepted(self, raw: object) -> bool:
        return isinstance(self.receive(raw), Ok)


def main() -> None:
    service = CounterService()
    res = service.increment(1)
    if isinstance(res, Ok):
        sys.stdout.write(f"value={res.value.value}\\n")


if __name__ == "__main__":
    main()
`;
}

export function buildPythonCounterTest(pkgName: string): string {
  return `from __future__ import annotations

${["from gen.counter_machine import Err, Ok", `from ${pkgName} import CounterService`].sort().join("\n")}


def test_increment_and_reset() -> None:
    # spec/counter/index.md, "Story: Count up"
    service = CounterService()
    s1 = service.increment(2)
    assert isinstance(s1, Ok)
    assert s1.value.value == 2
    s2 = service.reset()
    assert isinstance(s2, Ok)
    assert s2.value.value == 0


def test_refuses_invalid_increment_and_zero_reset() -> None:
    # spec/counter/index.md, "Story: Count up"
    service = CounterService()
    assert isinstance(service.increment(0), Err)
    assert isinstance(service.reset(), Err)
    assert not service.receive_accepted({"type": "increment", "amount": "2"})
    assert service.state().value == 0
`;
}

export function buildPythonCounterDriver(pkgName: string): string {
  return `# spec/counter/index.md, "Story: Count up"
from __future__ import annotations

import sys
from pathlib import Path
from typing import Any

_ROOT = Path(__file__).resolve().parents[2]
for _entry in (str(_ROOT), str(_ROOT / "src")):
    if _entry not in sys.path:
        sys.path.insert(0, _entry)

${["from gen._conformance import Outcome, run_driver", `from ${pkgName} import CounterService`].sort().join("\n")}


class CounterDriver:
    def __init__(self) -> None:
        self._entities: dict[str, CounterService] = {}

    def _entity(self, key: str) -> CounterService:
        service = self._entities.get(key)
        if service is None:
            service = CounterService()
            self._entities[key] = service
        return service

    def reset(self, keys: list[str] | None = None) -> Any:
        self._entities.clear()
        first = keys[0] if keys else "default"
        return self._entity(first).state()

    def dispatch(self, key: str, event: dict[str, Any], by: Any = None) -> Outcome:
        return self.receive(key, event, by)

    def receive(self, key: str, raw: Any, by: Any = None) -> Outcome:
        _ = by
        return "accepted" if self._entity(key).receive_accepted(raw) else "refused"

    def observe(self, key: str) -> Any:
        return self._entity(key).state()


if __name__ == "__main__":
    run_driver(CounterDriver())
`;
}

export function scaffoldPython(plan: ScaffoldPlan): void {
  const pkgName = toIdent(plan.projectName);

  writeFiles(plan.targetDir, {
    ".gitignore": `.venv/\n__pycache__/\n*.pyc\n*.egg-info/\n.pytest_cache/\n.ruff_cache/\n.mypy_cache/\n.ty_cache/\n.hypothesis/\n.coverage\ndist/\nbuild/\ngen/\n.cache/\n.spec-cache/\n.studio/\n.DS_Store\n`,
    ".github/workflows/check.yml": baseCheckWorkflow({
      node: false,
      vibestackVersion: plan.vibestackVersion,
      python: { dir: "." },
    }),
    "pyproject.toml": buildPythonPyproject(plan.projectName, pkgName),
    "vibestack.json": json({
      defaults: { lang: "python" },
      spec: {
        owners: {
          counter: {
            dir: ".",
            lang: "python",
            faces: { hypothesis: true },
            drivers: {
              counter: {
                command: "uv run python tests/drivers/counter.py",
                probeRaw: true,
              },
            },
          },
        },
      },
      studio: {
        dev: `uv run python -m ${pkgName}`,
      },
    }),
    "spec/index.md": COUNTER_SPEC_INDEX_MD,
    "spec/counter/index.md": COUNTER_SPEC_MD,
    [`src/${pkgName}/__init__.py`]: buildPythonCounterInit(),
    [`src/${pkgName}/__main__.py`]: "from .service import main\n\nmain()\n",
    [`src/${pkgName}/service.py`]: buildPythonCounterService(),
    "tests/test_counter.py": buildPythonCounterTest(pkgName),
    "tests/drivers/counter.py": buildPythonCounterDriver(pkgName),
    Dockerfile: `FROM ghcr.io/astral-sh/uv:python3.13-bookworm-slim AS builder
WORKDIR /app
COPY pyproject.toml ./
COPY gen ./gen
COPY src ./src
RUN uv sync --no-dev

FROM python:3.13-slim-bookworm AS runtime
WORKDIR /app
RUN useradd --create-home --shell /usr/sbin/nologin app
COPY --from=builder /app/.venv /app/.venv
COPY --from=builder /app/gen /app/gen
COPY --from=builder /app/src /app/src
ENV PATH="/app/.venv/bin:$PATH" PYTHONPATH=".:src"
USER app
CMD ["python", "-m", "${pkgName}"]
`,
    "README.md": `# ${plan.projectName}\n\nPure Python Vibestack project using \`uv\`, Pydantic v2, Pyright, Ruff, Hypothesis, and pytest (zero \`package.json\`). Add FastAPI or Textual when building HTTP or TUI layers (see \`examples/python-llm\`).\n\n\`\`\`bash\nvibestack check\n\`\`\`\n`,
  });
}
