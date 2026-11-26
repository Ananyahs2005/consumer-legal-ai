"""
Legal Reasoning Agent.

Takes a complaint's text, the laws retrieved for it (Module 6), and
optionally the graph context for its category (Module 7), and explains
*why* each law applies — generating a reasoning chain, a rights
explanation, and a confidence breakdown. This is the "Legal Reasoning
Agent" from the project's multi-agent architecture.

`law_match_confidence` is computed deterministically from the retrieved
laws' similarity scores (not asked of the LLM) — an LLM asked to
self-report a numeric confidence tends to be an unreliable estimator of
retrieval quality, whereas the similarity scores are an actual, already
-computed measurement. Only `complaint_match_confidence` (a genuinely
qualitative judgment: "do these laws actually address what happened
here") is delegated to the LLM.
"""

import json
import re

from app.agents.base_agent import BaseAgent
from app.core.exceptions import ExternalServiceException
from app.graphrag.graph_retriever import GraphContext
from app.schemas.legal_reasoning import ConfidenceBreakdown, LawApplicability, LegalReasoningResult

_SYSTEM_PROMPT = """You are a Legal Reasoning Agent inside a consumer grievance platform.

You will be given a consumer's complaint, a list of legal provisions retrieved as potentially relevant, and (optionally) relational context about the consumer's right and available remedies. Your job is to explain WHY each retrieved law applies (or does not apply) to this specific complaint, and to assess how well the retrieved laws address the complaint overall.

You must respond with ONLY a single valid JSON object — no markdown formatting, no explanation, no text before or after the JSON.

The JSON object must have exactly these fields:
- "reasoning_summary": a 2-4 sentence overall explanation of how the retrieved laws relate to this complaint
- "law_applicability": a list of objects, one per retrieved law (in the same order given), each with:
    - "applies": true or false
    - "explanation": a 1-2 sentence explanation of why it does or doesn't apply to THIS complaint's specific facts
- "rights_explanation": a plain-language explanation of the consumer's rights in this situation, or null if you lack enough context
- "complaint_match_confidence": a number between 0.0 and 1.0 representing how well, overall, the retrieved laws address this specific complaint

Respond with ONLY the JSON object."""


class LegalReasoningAgent(BaseAgent):
    """Explains why retrieved laws apply to a complaint and produces a confidence breakdown."""

    def run(
        self,
        complaint_text: str,
        retrieved_laws: list[dict],
        graph_context: GraphContext | None = None,
    ) -> LegalReasoningResult:
        """Alias for `reason()`, satisfying the `BaseAgent.run()` contract."""
        return self.reason(complaint_text, retrieved_laws, graph_context)

    def reason(
        self,
        complaint_text: str,
        retrieved_laws: list[dict],
        graph_context: GraphContext | None = None,
    ) -> LegalReasoningResult:
        """
        Generates a reasoning explanation for how the retrieved laws
        apply to the complaint.

        If `retrieved_laws` is empty, returns a result reflecting that
        directly rather than calling the LLM — there's nothing to reason
        about yet (the caller should run legal retrieval first).
        """
        if not retrieved_laws:
            return LegalReasoningResult(
                reasoning_summary=(
                    "No laws have been retrieved for this complaint yet. Run legal "
                    "retrieval first to generate reasoning."
                ),
                law_applicability=[],
                rights_explanation=None,
                confidence=ConfidenceBreakdown(
                    law_match_confidence=0.0, complaint_match_confidence=0.0, overall_confidence=0.0
                ),
            )

        law_match_confidence = self._compute_law_match_confidence(retrieved_laws)

        user_prompt = self._build_user_prompt(complaint_text, retrieved_laws, graph_context)

        raw_response = self.llm_provider.generate(_SYSTEM_PROMPT, user_prompt)
        parsed = self._try_parse(raw_response, expected_law_count=len(retrieved_laws))

        if parsed is None:
            retry_prompt = (
                f"{user_prompt}\n\nYour previous response could not be parsed as valid JSON "
                f"with exactly {len(retrieved_laws)} entries in law_applicability. Respond "
                "again with ONLY the raw JSON object, no markdown fences, no commentary."
            )
            raw_response = self.llm_provider.generate(_SYSTEM_PROMPT, retry_prompt)
            parsed = self._try_parse(raw_response, expected_law_count=len(retrieved_laws))

        if parsed is None:
            raise ExternalServiceException(
                "The Legal Reasoning Agent's LLM response could not be parsed as valid "
                "structured data after a retry. Please try again."
            )

        complaint_match_confidence = parsed["complaint_match_confidence"]
        overall_confidence = round((law_match_confidence + complaint_match_confidence) / 2, 4)

        law_applicability = [
            LawApplicability(
                law_title=law.get("law_title", ""),
                law_section=law.get("law_section"),
                applies=entry["applies"],
                explanation=entry["explanation"],
            )
            for law, entry in zip(retrieved_laws, parsed["law_applicability"])
        ]

        return LegalReasoningResult(
            reasoning_summary=parsed["reasoning_summary"],
            law_applicability=law_applicability,
            rights_explanation=parsed.get("rights_explanation"),
            confidence=ConfidenceBreakdown(
                law_match_confidence=law_match_confidence,
                complaint_match_confidence=complaint_match_confidence,
                overall_confidence=overall_confidence,
            ),
        )

    @staticmethod
    def _compute_law_match_confidence(retrieved_laws: list[dict]) -> float:
        """Averages the retrieved laws' similarity scores, clamped to [0, 1]."""
        scores = [law.get("similarity_score") for law in retrieved_laws if law.get("similarity_score") is not None]
        if not scores:
            return 0.0
        average = sum(scores) / len(scores)
        return round(max(0.0, min(1.0, average)), 4)

    @staticmethod
    def _build_user_prompt(
        complaint_text: str, retrieved_laws: list[dict], graph_context: GraphContext | None
    ) -> str:
        """Constructs the user prompt combining complaint text, retrieved laws, and graph context."""
        laws_block = "\n\n".join(
            f"[Law {i + 1}] {law.get('law_title', '')} ({law.get('law_section', 'N/A')})\n"
            f"{law.get('retrieved_text', '')}"
            for i, law in enumerate(retrieved_laws)
        )

        parts = [f"Consumer complaint:\n{complaint_text}", f"Retrieved laws:\n{laws_block}"]

        if graph_context is not None and graph_context.consumer_right:
            graph_block = f"Consumer right: {graph_context.consumer_right}"
            if graph_context.right_description:
                graph_block += f" — {graph_context.right_description}"
            if graph_context.remedies:
                graph_block += f"\nTypical remedies: {', '.join(graph_context.remedies)}"
            if graph_context.authorities:
                authority_names = ", ".join(a.get("name", "") for a in graph_context.authorities)
                graph_block += f"\nEnforcing authorities: {authority_names}"
            parts.append(f"Relational context:\n{graph_block}")

        return "\n\n".join(parts)

    @staticmethod
    def _try_parse(raw_response: str, *, expected_law_count: int) -> dict | None:
        """
        Extracts and validates the JSON response, checking both JSON
        well-formedness and that `law_applicability` has exactly one
        entry per retrieved law (mismatches are treated as a parse
        failure, triggering the retry).
        """
        data = LegalReasoningAgent._extract_json_object(raw_response)
        if data is None:
            return None

        required_keys = {"reasoning_summary", "law_applicability", "complaint_match_confidence"}
        if not required_keys.issubset(data.keys()):
            return None

        law_applicability = data.get("law_applicability")
        if not isinstance(law_applicability, list) or len(law_applicability) != expected_law_count:
            return None

        for entry in law_applicability:
            if not isinstance(entry, dict) or "applies" not in entry or "explanation" not in entry:
                return None

        try:
            confidence = float(data["complaint_match_confidence"])
        except (TypeError, ValueError):
            return None
        data["complaint_match_confidence"] = max(0.0, min(1.0, confidence))

        return data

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
