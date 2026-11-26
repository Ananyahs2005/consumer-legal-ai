"""
Refresh token repository.
"""

from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.refresh_token import RefreshToken


async def create(
    db: AsyncSession, *, user_id: int, token_hash: str, expires_at: datetime
) -> RefreshToken:
    """Persist a newly issued refresh token (stored as a hash)."""
    refresh_token = RefreshToken(user_id=user_id, token_hash=token_hash, expires_at=expires_at)
    db.add(refresh_token)
    await db.commit()
    await db.refresh(refresh_token)
    return refresh_token


async def get_valid_by_hash(db: AsyncSession, token_hash: str) -> RefreshToken | None:
    """
    Fetch a refresh token by its hash, returning it only if it exists,
    has not been revoked, and has not expired.
    """
    result = await db.execute(select(RefreshToken).where(RefreshToken.token_hash == token_hash))
    token = result.scalar_one_or_none()

    if token is None:
        return None
    if token.is_revoked:
        return None

    # SQLite does not persist tzinfo even on a DateTime(timezone=True)
    # column, so values read back may be naive while Postgres would
    # return them as timezone-aware. Normalize to UTC-aware before
    # comparing so this repository behaves identically on both backends.
    expires_at = token.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    if expires_at < datetime.now(timezone.utc):
        return None
    return token


async def revoke(db: AsyncSession, token: RefreshToken) -> None:
    """Mark a refresh token as revoked (used on logout and token rotation)."""
    token.is_revoked = True
    db.add(token)
    await db.commit()
