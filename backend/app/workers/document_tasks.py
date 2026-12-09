"""ARQ task functions: document ingestion and purges, plus account cleanup."""

from __future__ import annotations

import uuid
from typing import Any

from arq import Retry

from app.db.session import AsyncSessionLocal
from app.modules.documents.ingestion import IngestionPipeline
from app.modules.users.cleanup import purge_unverified_accounts


def _pipeline(ctx: dict[str, Any]) -> IngestionPipeline:
    pipeline: IngestionPipeline = ctx["pipeline"]
    return pipeline


async def process_document(ctx: dict[str, Any], document_id: str) -> str | None:
    return await _pipeline(ctx).process(uuid.UUID(document_id))


async def resume_stalled_documents(ctx: dict[str, Any]) -> int:
    return len(await _pipeline(ctx).resume_stalled())


async def purge_unverified_users(ctx: dict[str, Any]) -> int:
    async with AsyncSessionLocal() as session:
        return await purge_unverified_accounts(session)


async def purge_document(ctx: dict[str, Any], document_id: str, storage_key: str) -> None:
    if not await _pipeline(ctx).purge(uuid.UUID(document_id), storage_key):
        raise Retry(defer=60)  # storage hiccup: ARQ retries (max_tries)
