"""
Complaint generation schemas.
"""

from pydantic import BaseModel, Field


class GeneratedLetterDraft(BaseModel):
    """
    Structured output of the Complaint Generation Agent, before the
    service layer combines `letter_body` and `relief_requested` into
    the final `letter_content` stored on the `GeneratedLetter` record.
    """

    subject: str = Field(description="A concise, professional subject line for the complaint letter.")
    letter_body: str = Field(description="The main body of the formal complaint letter.")
    relief_requested: str = Field(description="A clear statement of the specific relief/remedy being requested.")
