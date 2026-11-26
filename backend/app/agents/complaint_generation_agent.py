"""
Complaint Generation Agent.

Drafts a formal, professionally-formatted consumer complaint letter
(subject, body, relief requested) using the complaint's details and the
legal provisions retrieved for it (Module 6). Deliberately does not
depend on Module 8's reasoning output, since reasoning isn't persisted
(computed on-demand per request) — requiring it here would mean either
re-running an LLM call just to get inputs for another LLM call, or
threading ephemeral state through an extra parameter for no strong
benefit. The retrieved laws' text alone gives the LLM enough legal
grounding to draft a credible letter.
"""

import json
import re

from app.agents.base_agent import BaseAgent
from app.core.exceptions import ExternalServiceException
from app.schemas.complaint_generation import GeneratedLetterDraft

_SYSTEM_PROMPT = """You are a Complaint Generation Agent inside a consumer grievance platform.

Your job is to draft a formal, professional consumer complaint letter based on the complaint details and legal provisions provided. The letter should be respectful but firm, clearly state the facts, cite the relevant legal provisions where appropriate, and end with a specific, actionable request for relief.

You must respond with ONLY a single valid JSON object — no markdown formatting, no explanation, no text before or after the JSON.

The JSON object must have exactly these fields:
- "subject": a concise, professional subject line (under 15 words)
- "letter_body": the main body of the letter — an opening stating the issue, a factual account of what happened, and reference to the applicable consumer protection provisions. Do NOT include a "Relief Requested" section here; that goes in the next field. Do NOT include a salutation/signature block.
- "relief_requested": a clear, specific statement of what the consumer is asking the company to do (e.g. full refund, replacement, compensation, and by what deadline)

Respond with ONLY the JSON object."""


class ComplaintGenerationAgent(BaseAgent):
    """Drafts a formal complaint letter for a complaint."""

    def run(
        self,
        complaint_text: str,
        company_name: str | None,
        product_or_service: str | None,
        category: str | None,
        retrieved_laws: list[dict],
    ) -> GeneratedLetterDraft:
        """Alias for `generate()`, satisfying the `BaseAgent.run()` contract."""
        return self.generate(complaint_text, company_name, product_or_service, category, retrieved_laws)

    def generate(
        self,
        complaint_text: str,
        company_name: str | None,
        product_or_service: str | None,
        category: str | None,
        retrieved_laws: list[dict],
    ) -> GeneratedLetterDraft:
        """Generates a formal complaint letter draft, retrying once on a malformed LLM response."""
        user_prompt = self._build_user_prompt(
            complaint_text, company_name, product_or_service, category, retrieved_laws
        )

        raw_response = self.llm_provider.generate(_SYSTEM_PROMPT, user_prompt)
        draft = self._try_parse(raw_response)

        if draft is None:
            retry_prompt = (
                f"{user_prompt}\n\nYour previous response could not be parsed as valid JSON. "
                "Respond again with ONLY the raw JSON object, no markdown fences, no commentary."
            )
            raw_response = self.llm_provider.generate(_SYSTEM_PROMPT, retry_prompt)
            draft = self._try_parse(raw_response)

        if draft is None:
            raise ExternalServiceException(
                "The Complaint Generation Agent's LLM response could not be parsed as valid "
                "structured data after a retry. Please try again."
            )

        return draft

    @staticmethod
    def _build_user_prompt(
        complaint_text: str,
        company_name: str | None,
        product_or_service: str | None,
        category: str | None,
        retrieved_laws: list[dict],
    ) -> str:
        """Constructs the user prompt with complaint details and cited legal provisions."""
        details = [f"Complaint description:\n{complaint_text}"]

        if company_name:
            details.append(f"Company: {company_name}")
        if product_or_service:
            details.append(f"Product/Service: {product_or_service}")
        if category:
            details.append(f"Category: {category}")

        if retrieved_laws:
            laws_block = "\n\n".join(
                f"- {law.get('law_title', '')} ({law.get('law_section', 'N/A')}): "
                f"{law.get('retrieved_text', '')}"
                for law in retrieved_laws
            )
            details.append(f"Applicable legal provisions:\n{laws_block}")

        return "\n\n".join(details)

    @staticmethod
    def _try_parse(raw_response: str) -> GeneratedLetterDraft | None:
        """Extracts and validates the JSON response into a GeneratedLetterDraft."""
        data = ComplaintGenerationAgent._extract_json_object(raw_response)
        if data is None:
            return None

        required_keys = {"subject", "letter_body", "relief_requested"}
        if not required_keys.issubset(data.keys()):
            return None

        try:
            return GeneratedLetterDraft(**{k: data[k] for k in required_keys})
        except Exception:  # noqa: BLE001 - any validation failure means "try again"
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
