"""
LLM provider abstraction.
"""

from abc import ABC, abstractmethod

from app.core.config import settings
from app.core.exceptions import ExternalServiceException


class LLMProvider(ABC):
    """Abstract interface every concrete LLM backend must implement."""

    @abstractmethod
    def generate(self, system_prompt: str, user_prompt: str) -> str:
        """Sends a system/user prompt pair to the LLM and returns its raw text response."""
        raise NotImplementedError


class OllamaLLMProvider(LLMProvider):
    """Default production provider: a locally-running Ollama instance."""

    def __init__(self, model: str | None = None, temperature: float = 0.0) -> None:
        self._model_name = model or settings.OLLAMA_MODEL
        self._temperature = temperature
        self._client = None

    def _get_client(self):
        if self._client is None:
            from langchain_ollama import ChatOllama

            self._client = ChatOllama(
                base_url=settings.OLLAMA_BASE_URL,
                model=self._model_name,
                temperature=self._temperature,
            )
        return self._client

    def generate(self, system_prompt: str, user_prompt: str) -> str:
        from langchain_core.messages import HumanMessage, SystemMessage

        try:
            client = self._get_client()
            response = client.invoke(
                [SystemMessage(content=system_prompt), HumanMessage(content=user_prompt)]
            )
        except Exception as exc:
            raise ExternalServiceException(
                f"Could not reach the local LLM (Ollama) at {settings.OLLAMA_BASE_URL}. "
                f"Ensure Ollama is running and the '{self._model_name}' model has been "
                f"pulled (`ollama pull {self._model_name}`)."
            ) from exc

        return response.content


_default_provider: LLMProvider | None = None


def get_llm_provider() -> LLMProvider:
    """Returns the shared default LLM provider instance (Ollama), creating it on first use."""
    global _default_provider
    if _default_provider is None:
        _default_provider = OllamaLLMProvider()
    return _default_provider
