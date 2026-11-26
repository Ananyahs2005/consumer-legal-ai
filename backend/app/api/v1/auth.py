"""
Authentication API routes.
"""

from fastapi import APIRouter, Depends, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.auth import LogoutResponse, RefreshTokenRequest, TokenResponse, UserRegisterRequest
from app.schemas.user import UserResponse
from app.services import auth_service

router = APIRouter()


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user account",
)
async def register(
    payload: UserRegisterRequest,
    db: AsyncSession = Depends(get_db),
) -> User:
    """Creates a new user account with the default `user` role."""
    return await auth_service.register_user(
        db, email=payload.email, full_name=payload.full_name, password=payload.password
    )


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Authenticate and obtain an access/refresh token pair",
)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    """Authenticates a user via email + password."""
    user = await auth_service.authenticate_user(
        db, email=form_data.username, password=form_data.password
    )
    return await auth_service.issue_tokens(db, user)


@router.post(
    "/refresh",
    response_model=TokenResponse,
    summary="Exchange a valid refresh token for a new token pair",
)
async def refresh(
    payload: RefreshTokenRequest,
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    """Rotates the refresh token and issues a new access token."""
    return await auth_service.refresh_access_token(db, refresh_token_plain=payload.refresh_token)


@router.post(
    "/logout",
    response_model=LogoutResponse,
    summary="Revoke a refresh token, ending that session",
)
async def logout(
    payload: RefreshTokenRequest,
    db: AsyncSession = Depends(get_db),
) -> LogoutResponse:
    """Revokes the given refresh token so it can no longer be used."""
    await auth_service.logout_user(db, refresh_token_plain=payload.refresh_token)
    return LogoutResponse(message="Successfully logged out")


@router.get(
    "/me",
    response_model=UserResponse,
    summary="Get the currently authenticated user's profile",
)
async def get_me(current_user: User = Depends(get_current_active_user)) -> User:
    """Returns the profile of the user identified by the bearer access token."""
    return current_user
