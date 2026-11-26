"""
Authority recommendation agent schemas.
"""

from pydantic import BaseModel


class AuthorityRecommendationDraft(BaseModel):
    """
    A single recommended authority for a complaint, produced by the
    Authority Recommendation Agent.

    `authority_name` and `authority_type` come from the deterministic
    Module 7 taxonomy lookup (not the LLM) — only `reason` is
    LLM-generated, following the same "don't let the LLM invent
    something we already know deterministically" principle established
    in Module 8's `law_match_confidence`.
    """

    authority_name: str
    authority_type: str | None
    reason: str
