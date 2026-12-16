"""Refuse throwaway inboxes at sign-up: such accounts can never be reached again."""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path

_DOMAINS_FILE = Path(__file__).parent / "data" / "disposable_domains.txt"


@lru_cache(maxsize=1)
def _domains() -> frozenset[str]:
    lines = _DOMAINS_FILE.read_text(encoding="utf-8").splitlines()
    return frozenset(
        line.strip().lower() for line in lines if line.strip() and not line.startswith("#")
    )


def is_disposable(email: str) -> bool:
    """True when the domain, or a parent of it, is a known throwaway service."""
    domain = email.rsplit("@", 1)[-1].lower()
    parts = domain.split(".")
    return any(".".join(parts[i:]) in _domains() for i in range(len(parts) - 1))
