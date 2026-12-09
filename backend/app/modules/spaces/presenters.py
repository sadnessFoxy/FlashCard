"""Turn spaces into API schemas with what they hold (documents, cards due now)."""

from __future__ import annotations

import uuid
from datetime import UTC, datetime

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.documents.repository import DocumentRepository
from app.modules.spaces.models import Space
from app.modules.spaces.schemas import SpaceOut
from app.modules.study.reviews.repository import ReviewRepository


async def present_spaces(
    session: AsyncSession, owner_id: uuid.UUID, spaces: list[Space]
) -> list[SpaceOut]:
    documents = await DocumentRepository(session).count_by_space(owner_id)
    due = await ReviewRepository(session).due_count_by_space(owner_id, datetime.now(UTC))
    return [
        SpaceOut.model_validate(space).model_copy(
            update={
                "document_count": documents.get(space.id, 0),
                "due_card_count": due.get(space.id, 0),
            }
        )
        for space in spaces
    ]


async def present_space(session: AsyncSession, owner_id: uuid.UUID, space: Space) -> SpaceOut:
    return (await present_spaces(session, owner_id, [space]))[0]
