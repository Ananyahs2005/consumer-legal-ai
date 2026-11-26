"""
Base agent class.
"""

from abc import ABC, abstractmethod
from typing import Any

from app.agents.llm_provider import LLMProvider, get_llm_provider


class BaseAgent(ABC):
    """Abstract base class for all pipeline agents."""

    def __init__(self, llm_provider: LLMProvider | None = None) -> None:
        self.llm_provider = llm_provider or get_llm_provider()

    @abstractmethod
    def run(self, *args: Any, **kwargs: Any) -> Any:
        """Executes the agent's task. Each subclass defines its own signature/return type."""
        raise NotImplementedError
