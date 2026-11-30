"""CSRF origin check, including the same-origin mode used behind a Cloudflare quick tunnel."""

from __future__ import annotations

import pytest
from fastapi import FastAPI
from httpx import ASGITransport, AsyncClient

from app.api.middleware import CsrfOriginMiddleware

WEB = {"X-Client-Platform": "web"}


def make_client(*, allow_same_origin: bool) -> AsyncClient:
    app = FastAPI()
    app.add_middleware(
        CsrfOriginMiddleware,
        allowed_origins=["https://app.example.com"],
        allow_same_origin=allow_same_origin,
    )

    @app.post("/thing")
    async def thing() -> dict[str, bool]:
        return {"ok": True}

    return AsyncClient(transport=ASGITransport(app=app), base_url="http://internal")


async def status(client: AsyncClient, origin: str | None, host: str) -> int:
    headers = {**WEB, "Host": host}
    if origin is not None:
        headers["Origin"] = origin
    return (await client.post("/thing", headers=headers)).status_code


async def test_listed_origin_is_accepted_in_both_modes() -> None:
    for same in (False, True):
        async with make_client(allow_same_origin=same) as c:
            assert await status(c, "https://app.example.com", "anything") == 200


async def test_same_origin_needs_the_option() -> None:
    async with make_client(allow_same_origin=False) as c:
        assert await status(c, "https://abc.trycloudflare.com", "abc.trycloudflare.com") == 403
    async with make_client(allow_same_origin=True) as c:
        assert await status(c, "https://abc.trycloudflare.com", "abc.trycloudflare.com") == 200


@pytest.mark.parametrize(
    ("origin", "host"),
    [
        ("https://evil.example", "abc.trycloudflare.com"),  # another site
        ("https://abc.trycloudflare.com.evil.example", "abc.trycloudflare.com"),
        (None, "abc.trycloudflare.com"),  # no Origin at all
        ("null", "abc.trycloudflare.com"),  # sandboxed or file pages
    ],
)
async def test_foreign_origins_are_still_rejected(origin: str | None, host: str) -> None:
    async with make_client(allow_same_origin=True) as c:
        assert await status(c, origin, host) == 403
