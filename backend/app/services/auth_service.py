"""
Authentication service.
"""

from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.security import (
    create_access_token,
    generate_refresh_token,
    hash_password,
    hash_refresh_token,
    refresh_token_expiry,
    verify_password,
)
from app.core.exceptions import ConflictException, UnauthorizedException
from app.models.user import User
from app.repositories import refresh_token_repository, user_repository
from app.schemas.auth import TokenResponse


async def register_user(db: AsyncSession, *, email: str, full_name: str, password: str) -> User:
    """Registers a new user account."""
    existing_user = await user_repository.get_by_email(db, email)
    if existing_user is not None:
        raise ConflictException("An account with this email already exists")

    hashed_password = hash_password(password)
    return await user_repository.create(
        db, email=email, full_name=full_name, hashed_password=hashed_password
    )


async def authenticate_user(db: AsyncSession, *, email: str, password: str) -> User:
    """Verifies credentials and returns the corresponding user."""
    user = await user_repository.get_by_email(db, email)
    if user is None or not verify_password(password, user.hashed_password):
        raise UnauthorizedException("Incorrect email or password")

    if not user.is_active:
        raise UnauthorizedException("This account has been deactivated")

    return user


async def issue_tokens(db: AsyncSession, user: User) -> TokenResponse:
    """Issues a fresh access/refresh token pair for the given user."""
    access_token = create_access_token(subject=str(user.id), role=user.role.value)

    refresh_token_plain = generate_refresh_token()
    await refresh_token_repository.create(
        db,
        user_id=user.id,
        token_hash=hash_refresh_token(refresh_token_plain),
        expires_at=refresh_token_expiry(),
    )

    return TokenResponse(access_token=access_token, refresh_token=refresh_token_plain)


async def refresh_access_token(db: AsyncSession, *, refresh_token_plain: str) -> TokenResponse:
    """Exchanges a valid, non-revoked refresh token for a brand new token pair."""
    token_hash = hash_refresh_token(refresh_token_plain)
    stored_token = await refresh_token_repository.get_valid_by_hash(db, token_hash)
    if stored_token is None:
        raise UnauthorizedException("Invalid or expired refresh token")

    user = await user_repository.get_by_id(db, stored_token.user_id)
    if user is None or not user.is_active:
        raise UnauthorizedException("User not found or inactive")

    await refresh_token_repository.revoke(db, stored_token)
    return await issue_tokens(db, user)


async def logout_user(db: AsyncSession, *, refresh_token_plain: str) -> None:
    """Revokes the given refresh token, ending that session."""
    token_hash = hash_refresh_token(refresh_token_plain)
    stored_token = await refresh_token_repository.get_valid_by_hash(db, token_hash)
    if stored_token is not None:
        await refresh_token_repository.revoke(db, stored_token)
