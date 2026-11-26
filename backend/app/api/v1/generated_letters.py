"""
Generated letter API routes.
"""

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.db.session import get_db
from app.models.generated_letter import GeneratedLetter
from app.models.user import User
from app.schemas.generated_letter import (
    GeneratedLetterCreate,
    GeneratedLetterResponse,
    GeneratedLetterUpdate,
)
from app.services import generated_letter_service

router = APIRouter()


@router.post(
    "/{complaint_id}/letters",
    response_model=GeneratedLetterResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a generated complaint letter",
)
async def create_generated_letter(
    complaint_id: int,
    payload: GeneratedLetterCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> GeneratedLetter:
    return await generated_letter_service.create_generated_letter(
        db, complaint_id=complaint_id, current_user=current_user, payload=payload
    )


@router.get(
    "/{complaint_id}/letters",
    response_model=list[GeneratedLetterResponse],
    summary="List generated letters for a complaint",
)
async def list_generated_letters(
    complaint_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> list[GeneratedLetter]:
    return await generated_letter_service.list_generated_letters(
        db, complaint_id=complaint_id, current_user=current_user
    )


@router.get(
    "/letters/{letter_id}",
    response_model=GeneratedLetterResponse,
    summary="Get a single generated letter by ID",
)
async def get_generated_letter(
    letter_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> GeneratedLetter:
    return await generated_letter_service.get_owned_letter(
        db, letter_id=letter_id, current_user=current_user
    )


@router.put(
    "/letters/{letter_id}",
    response_model=GeneratedLetterResponse,
    summary="Edit a generated letter's subject/content",
)
async def update_generated_letter(
    letter_id: int,
    payload: GeneratedLetterUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> GeneratedLetter:
    letter = await generated_letter_service.get_owned_letter(
        db, letter_id=letter_id, current_user=current_user
    )
    return await generated_letter_service.update_generated_letter(db, letter=letter, payload=payload)


@router.delete(
    "/letters/{letter_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a generated letter",
)
async def delete_generated_letter(
    letter_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
) -> None:
    letter = await generated_letter_service.get_owned_letter(
        db, letter_id=letter_id, current_user=current_user
    )
    await generated_letter_service.delete_generated_letter(db, letter=letter)
