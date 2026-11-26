"""
Authentication-related Pydantic schemas.
"""

from pydantic import BaseModel, EmailStr, Field


class UserRegisterRequest(BaseModel):
    """Payload for POST /auth/register."""

    email: EmailStr
    full_name: str = Field(min_length=2, max_length=255)
    password: str = Field(
        min_length=8,
        max_length=128,
        description="Minimum 8 characters.",
    )


class TokenResponse(BaseModel):
    """Response returned after successful login or token refresh."""

    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class RefreshTokenRequest(BaseModel):
    """Payload for POST /auth/refresh and POST /auth/logout."""

    refresh_token: str


class LogoutResponse(BaseModel):
    """Response returned after a successful logout."""

    message: str
