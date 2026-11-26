"""
Authentication & authorization dependencies.
"""

from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.security import decode_access_token
from app.core.config import settings
from app.core.exceptions import ForbiddenException, UnauthorizedException
from app.db.session import get_db
from app.models.user import User, UserRole
from app.repositories import user_repository

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_PREFIX}/auth/login")


async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db),
) -> User:
    """Resolves the currently authenticated user from the bearer access token."""
    payload = decode_access_token(token)
    user_id_raw = payload.get("sub")
    if user_id_raw is None:
        raise UnauthorizedException("Invalid authentication credentials")

    user = await user_repository.get_by_id(db, int(user_id_raw))
    if user is None:
        raise UnauthorizedException("User no longer exists")

    return user


async def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    """Ensures the resolved user's account is active."""
    if not current_user.is_active:
        raise ForbiddenException("This account has been deactivated")
    return current_user


def require_admin(current_user: User = Depends(get_current_active_user)) -> User:
    """Route dependency that restricts access to admin users only."""
    if current_user.role != UserRole.ADMIN:
        raise ForbiddenException("This action requires administrator privileges")
    return current_user
