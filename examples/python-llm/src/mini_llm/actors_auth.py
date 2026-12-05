# spec/model.md, "Story: Expose HTTP endpoints with role enforcement"
from __future__ import annotations

from typing import Final

from gen import model as model_spec
from gen._machine import Sender, authenticated

_VALID_ROLES: Final[dict[str, model_spec.Role]] = {
    "Trainer": "Trainer",
    "Chatter": "Chatter",
    "Admin": "Admin",
}


def authenticate_role(raw_role: str) -> Sender[model_spec.Role]:
    """Sole authority minting Sender capabilities for model transitions."""
    role = _VALID_ROLES.get(raw_role)
    if role is None:
        raise ValueError(f"unknown role: {raw_role!r}")
    return authenticated(role)


def trainer_sender() -> Sender[model_spec.Role]:
    return authenticated("Trainer")


def chatter_sender() -> Sender[model_spec.Role]:
    return authenticated("Chatter")


def admin_sender() -> Sender[model_spec.Role]:
    return authenticated("Admin")
