"""
Authority Recommendation Agent.

Recommends the appropriate escalation authority/authorities for a
complaint. Which authorities apply to a given category is a
deterministic lookup we already have — Module 7's
`app.graphrag.schema.authorities_for_category` — so, following the same
principle established in Module 8 (`law_match_confidence` computed
deterministically rather than asked of the LLM), this agent does NOT
ask the LLM to pick authorities. It only asks the LLM to explain, in
complaint-specific terms, why each already-selected authority is
appropriate.
"""

import json
import re

from app.agents.base_agent import BaseAgent
from app.core.exceptions import ExternalServiceException
from app.graphrag import schema
from app.schemas.authority_recommendation_draft import AuthorityRecommendationDraft

_SYSTEM_PROMPT = """You are an Authority Recommendation Agent inside a consumer grievance platform.

You will be given a consumer's complaint and a list of escalation authorities that are appropriate for this type of complaint (already determined). Your job is to explain, in 1-2 sentences per authority, why escalating to THIS SPECIFIC authority makes sense given the specific facts of THIS complaint.

You must respond with ONLY a single valid JSON object — no markdown formatting, no explanation, no text before or after the JSON.

The JSON object must have exactly one field:
- "reasons": a list of strings, one reason per authority, in the SAME ORDER the authorities were given to you

Respond with ONLY the JSON object."""


class AuthorityRecommendationAgent(BaseAgent):
    """Recommends escalation authorities for a complaint, with complaint-specific reasoning."""

    def run(self, complaint_text: str, category: str) -> list[AuthorityRecommendationDraft]:
        """Alias for `recommend()`, satisfying the `BaseAgent.run()` contract."""
        return self.recommend(complaint_text, category)

    def recommend(self, complaint_text: str, category: str) -> list[AuthorityRecommendationDraft]:
        """
        Returns a recommendation (with LLM-generated reasoning) for each
        authority Module 7's taxonomy associates with `category`.
        """
        authority_names = schema.authorities_for_category(category)
        authority_type_by_name = {a["name"]: a["type"] for a in schema.AUTHORITIES}

        user_prompt = self._build_user_prompt(complaint_text, category, authority_names)

        raw_response = self.llm_provider.generate(_SYSTEM_PROMPT, user_prompt)
        reasons = self._try_parse(raw_response, expected_count=len(authority_names))

        if reasons is None:
            retry_prompt = (
                f"{user_prompt}\n\nYour previous response could not be parsed as valid JSON "
                f"with exactly {len(authority_names)} reasons. Respond again with ONLY the raw "
                "JSON object, no markdown fences, no commentary."
            )
            raw_response = self.llm_provider.generate(_SYSTEM_PROMPT, retry_prompt)
            reasons = self._try_parse(raw_response, expected_count=len(authority_names))

        if reasons is None:
            raise ExternalServiceException(
                "The Authority Recommendation Agent's LLM response could not be parsed as "
                "valid structured data after a retry. Please try again."
            )

        return [
            AuthorityRecommendationDraft(
                authority_name=name, authority_type=authority_type_by_name.get(name), reason=reason
            )
            for name, reason in zip(authority_names, reasons)
        ]

    @staticmethod
    def _build_user_prompt(complaint_text: str, category: str, authority_names: list[str]) -> str:
        """Constructs the user prompt with the complaint and the pre-selected authorities."""
        authorities_block = "\n".join(f"- {name}" for name in authority_names)
        return (
            f"Consumer complaint (category: {category}):\n{complaint_text}\n\n"
            f"Authorities to explain (in this order):\n{authorities_block}"
        )

    @staticmethod
    def _try_parse(raw_response: str, *, expected_count: int) -> list[str] | None:
        """Extracts and validates the `reasons` list, checking it matches the expected count."""
        data = AuthorityRecommendationAgent._extract_json_object(raw_response)
        if data is None:
            return None

        reasons = data.get("reasons")
        if not isinstance(reasons, list) or len(reasons) != expected_count:
            return None
        if not all(isinstance(r, str) and r.strip() for r in reasons):
            return None

        return reasons

    @staticmethod
    def _extract_json_object(text: str) -> dict | None:
        """Extracts the first well-formed JSON object from `text`, tolerating markdown fences."""
        fenced = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.DOTALL)
        candidate = fenced.group(1) if fenced else text

        start = candidate.find("{")
        end = candidate.rfind("}")
        if start == -1 or end == -1 or end < start:
            return None

        try:
            parsed = json.loads(candidate[start : end + 1])
        except json.JSONDecodeError:
            return None

        return parsed if isinstance(parsed, dict) else None
