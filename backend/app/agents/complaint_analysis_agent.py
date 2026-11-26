"""
Complaint Analysis Agent.
"""

import json
import re

from pydantic import ValidationError

from app.agents.base_agent import BaseAgent
from app.core.exceptions import ExternalServiceException
from app.schemas.complaint_analysis import ComplaintAnalysisResult

ALLOWED_CATEGORIES = [
    "Defective Product",
    "Refund Issue",
    "Replacement Issue",
    "Delivery Issue",
    "Service Deficiency",
    "Unfair Trade Practice",
    "Billing or Overcharging",
    "Other",
]

_SYSTEM_PROMPT = f"""You are a Complaint Analysis Agent inside a consumer grievance platform.

Your job is to read a consumer's free-text complaint and extract structured information from it. You must respond with ONLY a single valid JSON object — no markdown formatting, no explanation, no text before or after the JSON.

The JSON object must have exactly these fields:
- "category": one of {json.dumps(ALLOWED_CATEGORIES)}, or null if genuinely unclear
- "company_name": the company/seller/service provider named in the complaint, or null if none is named
- "product_or_service": the specific product or service involved, or null if unclear
- "issue_summary": a neutral, one-to-two sentence summary of the core issue
- "key_entities": a list of short strings for notable details mentioned — order numbers, amounts, dates, locations (empty list if none)
- "timeline_description": a short description of any timeline mentioned (e.g. "ordered 3 weeks ago, no response since"), or null if no timeline is mentioned
- "confidence_score": a number between 0.0 and 1.0 representing your confidence in this extraction

Respond with ONLY the JSON object."""


def normalize_category(raw_category: str | None) -> str | None:
    """Maps a raw category string from the LLM onto the canonical ALLOWED_CATEGORIES list."""
    if not raw_category:
        return None

    normalized_input = raw_category.strip().lower()
    for canonical in ALLOWED_CATEGORIES:
        if canonical.lower() == normalized_input or canonical.lower() in normalized_input:
            return canonical
    return raw_category.strip()


class ComplaintAnalysisAgent(BaseAgent):
    """Extracts structured entities from a complaint's free-text description."""

    def run(self, complaint_text: str) -> ComplaintAnalysisResult:
        """Alias for `analyze()`, satisfying the `BaseAgent.run()` contract."""
        return self.analyze(complaint_text)

    def analyze(self, complaint_text: str) -> ComplaintAnalysisResult:
        """Runs the LLM extraction and returns a validated ComplaintAnalysisResult."""
        user_prompt = f"Consumer complaint:\n\n{complaint_text}"

        raw_response = self.llm_provider.generate(_SYSTEM_PROMPT, user_prompt)
        result = self._try_parse(raw_response)

        if result is None:
            retry_prompt = (
                f"{user_prompt}\n\nYour previous response could not be parsed as valid JSON. "
                "Respond again with ONLY the raw JSON object, no markdown fences, no commentary."
            )
            raw_response = self.llm_provider.generate(_SYSTEM_PROMPT, retry_prompt)
            result = self._try_parse(raw_response)

        if result is None:
            raise ExternalServiceException(
                "The Complaint Analysis Agent's LLM response could not be parsed as valid "
                "structured data after a retry. Please try again."
            )

        return result

    def _try_parse(self, raw_response: str) -> ComplaintAnalysisResult | None:
        """Attempts to extract and validate a JSON object from the LLM's raw text response."""
        data = self._extract_json_object(raw_response)
        if data is None:
            return None

        data["category"] = normalize_category(data.get("category"))

        try:
            return ComplaintAnalysisResult(**data)
        except ValidationError:
            return None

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
