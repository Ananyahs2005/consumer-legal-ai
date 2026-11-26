"""
Neo4j client.

Wraps the official async Neo4j driver behind a small interface
(`run_query`), mirroring the `LLMProvider` pattern from Module 5: the
driver connection is created lazily (so importing this module, or
constructing a GraphBuilder/GraphRetriever, never requires Neo4j to
already be reachable — only actually running a query does), and every
consumer of this class can have a fake substituted in tests.
"""

from typing import Any

from app.core.config import settings
from app.core.exceptions import ExternalServiceException


def neo4j_is_configured() -> bool:
    """
    Returns True if Neo4j connection details are present in settings.

    Lets callers (like GraphRetriever) check up-front whether to even
    attempt a Neo4j connection, instead of always trying and catching
    the resulting exception — used to decide when to fall back to the
    local, SQLite-derived graph context instead.
    """
    return bool(settings.NEO4J_URI and settings.NEO4J_PASSWORD)


class Neo4jClient:
    """Thin async wrapper around the Neo4j driver."""

    def __init__(self) -> None:
        self._driver = None

    def _get_driver(self):
        if self._driver is None:
            from neo4j import AsyncGraphDatabase

            if not settings.NEO4J_URI or not settings.NEO4J_PASSWORD:
                raise ExternalServiceException(
                    "Neo4j is not configured. Set NEO4J_URI, NEO4J_USERNAME, and "
                    "NEO4J_PASSWORD in your .env file (see .env.example) to your "
                    "Neo4j AuraDB Free instance's connection details."
                )

            self._driver = AsyncGraphDatabase.driver(
                settings.NEO4J_URI, auth=(settings.NEO4J_USERNAME, settings.NEO4J_PASSWORD)
            )
        return self._driver

    async def run_query(self, query: str, parameters: dict[str, Any] | None = None) -> list[dict]:
        """
        Executes a Cypher query and returns its results as a list of
        plain dicts (one per record).

        Raises ExternalServiceException if Neo4j is unreachable, not
        configured, or the query fails — with a message actionable
        enough to debug a misconfigured AuraDB connection.
        """
        driver = self._get_driver()
        try:
            async with driver.session(database=settings.NEO4J_DATABASE) as session:
                result = await session.run(query, parameters or {})
                return [record.data() async for record in result]
        except ExternalServiceException:
            raise
        except Exception as exc:
            raise ExternalServiceException(
                f"Could not execute query against Neo4j at {settings.NEO4J_URI}. "
                "Ensure your AuraDB instance is running and the credentials in "
                ".env are correct."
            ) from exc

    async def close(self) -> None:
        """Closes the underlying driver connection, if one was opened."""
        if self._driver is not None:
            await self._driver.close()
            self._driver = None


_default_client: Neo4jClient | None = None


def get_neo4j_client() -> Neo4jClient:
    """Returns the shared default Neo4j client instance, creating it on first use."""
    global _default_client
    if _default_client is None:
        _default_client = Neo4jClient()
    return _default_client
