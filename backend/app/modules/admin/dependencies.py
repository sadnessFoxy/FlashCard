"""Admin access: the role is checked here, on the server, for every admin endpoint (R13)."""

from __future__ import annotations

from typing import Annotated

from fastapi import Depends

from app.core.exceptions import AppError, ForbiddenError
from app.modules.auth.dependencies import get_current_user
from app.modules.users.models import User


async def require_admin(user: Annotated[User, Depends(get_current_user)]) -> User:
    if user.role != "admin":
        raise ForbiddenError("Admin only")
    return user


async def require_learner(user: Annotated[User, Depends(get_current_user)]) -> User:
    """Admin accounts only run the console; study features belong to user accounts."""
    if user.role == "admin":
        raise AppError("ADMIN_ACCOUNT", "Admin accounts use the admin console only", 403)
    return user
