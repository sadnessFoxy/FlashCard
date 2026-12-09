"""Remove sign-ups whose email was never verified, so made-up addresses do not pile up.

An unverified account cannot create spaces or upload files (study features need a verified
email), so deleting the row is enough; the address becomes free for its real owner.
"""

from __future__ import annotations

from datetime import UTC, datetime, timedelta

from sqlalchemy import delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.logging import get_logger
from app.modules.users.models import User

logger = get_logger(__name__)


async def purge_unverified_accounts(session: AsyncSession, now: datetime | None = None) -> int:
    cutoff = (now or datetime.now(UTC)) - timedelta(days=settings.UNVERIFIED_ACCOUNT_TTL_DAYS)
    result = await session.execute(
        delete(User)
        .where(
            User.email_verified_at.is_(None),
            User.role == "user",
            User.created_at < cutoff,
        )
        .returning(User.id)
    )
    removed = len(result.all())
    await session.commit()
    if removed:
        logger.info("Removed %d unverified accounts older than the cutoff", removed)
    return removed
