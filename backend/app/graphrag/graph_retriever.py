"""
Graph retriever.

High-level read interface over the graph built by `GraphBuilder`,
designed to be the entry point the Legal Reasoning Agent (Module 8)
calls to get relational context (rights, authorities, remedies) that
complements the Module 6 vector-search results — the same "retrieve
graph context together with RAG" requirement from the project spec.

Neo4j is optional, not mandatory: if it's configured and reachable,
`get_context_for_category()` queries it exactly as before. If it's not
configured, or a query against it fails, this automatically falls back
to a locally-built graph context instead of raising — derived from the
same curated taxonomy (app.graphrag.schema) that seeds the Neo4j graph
in the first place, plus the complaint's own retrieved laws already in
SQLite when the caller supplies them. Callers never see a connection
error either way.
"""

import logging
from dataclasses import dataclass, field

from app.core.exceptions import ExternalServiceException
from app.graphrag import schema
from app.graphrag.neo4j_client import Neo4jClient, get_neo4j_client, neo4j_is_configured

logger = logging.getLogger("consumer_legal_ai.graphrag.retriever")


@dataclass
class GraphContext:
    """Relational legal context for a complaint category."""

    consumer_right: str | None = None
    right_description: str | None = None
    remedies: list[str] = field(default_factory=list)
    authorities: list[dict] = field(default_factory=list)
    related_laws: list[dict] = field(default_factory=list)


class GraphRetriever:
    """Read-only queries over the knowledge graph (Neo4j if configured, local fallback otherwise)."""

    def __init__(self, client: Neo4jClient | None = None) -> None:
        self.client = client or get_neo4j_client()

    async def get_context_for_category(
        self, category: str, local_related_laws: list[dict] | None = None
    ) -> GraphContext:
        """
        Returns the consumer right, remedies, enforcing authorities, and
        related law nodes connected to the given complaint category.

        Uses the Neo4j knowledge graph if `NEO4J_URI`/`NEO4J_PASSWORD`
        are configured. If they're not configured, or a Neo4j query
        fails for any reason (unreachable instance, bad credentials,
        etc.), this logs a warning and falls back to `_get_local_context`
        instead of raising — the caller always gets a usable result.

        `local_related_laws` is only used by the local fallback path
        (e.g. graph_service passes the complaint's own persisted
        RetrievedLaw records here); it's ignored when Neo4j is used, so
        Neo4j-backed behavior is completely unchanged from before.
        """
        if neo4j_is_configured():
            try:
                return await self._get_context_from_neo4j(category)
            except ExternalServiceException as exc:
                logger.warning(
                    "Neo4j configured but unavailable for category=%r (%s) - "
                    "falling back to the local graph.",
                    category, exc.message,
                )
        return self._get_local_context(category, local_related_laws)

    async def _get_context_from_neo4j(self, category: str) -> GraphContext:
        """Original Neo4j-backed lookup — unchanged, still used whenever Neo4j is configured."""
        right_records = await self.client.run_query(
            """
            MATCH (l:Law {category: $category})-[:PROTECTS]->(r:ConsumerRight)
            RETURN DISTINCT r.name AS name, r.description AS description
            LIMIT 1
            """,
            {"category": category},
        )

        if not right_records:
            return GraphContext()

        right_name = right_records[0]["name"]

        remedy_records = await self.client.run_query(
            """
            MATCH (:ConsumerRight {name: $right_name})-[:REMEDIED_BY]->(rem:Remedy)
            RETURN rem.name AS name
            """,
            {"right_name": right_name},
        )

        authority_records = await self.client.run_query(
            """
            MATCH (l:Law {category: $category})-[:ENFORCED_BY]->(a:Authority)
            RETURN DISTINCT a.name AS name, a.type AS type
            """,
            {"category": category},
        )

        law_records = await self.client.run_query(
            """
            MATCH (l:Law {category: $category})
            RETURN l.law_id AS law_id, l.title AS title, l.section AS section
            """,
            {"category": category},
        )

        return GraphContext(
            consumer_right=right_name,
            right_description=right_records[0].get("description"),
            remedies=[r["name"] for r in remedy_records],
            authorities=[{"name": a["name"], "type": a["type"]} for a in authority_records],
            related_laws=law_records,
        )

    def _get_local_context(
        self, category: str, local_related_laws: list[dict] | None = None
    ) -> GraphContext:
        """
        Builds graph context entirely from local, in-process data — no
        database or network dependency:

        - consumer_right / right_description / remedies / authorities
          come from the curated taxonomy in app.graphrag.schema (the
          same static data used to seed the Neo4j graph, sourced from
          the Consumer Protection Act, 2019 — see that module's
          docstring for provenance).
        - related_laws comes from `local_related_laws` if the caller
          provides it (graph_service passes the complaint's own
          persisted RetrievedLaw rows from SQLite); otherwise it's
          empty, same as an unmatched Neo4j category lookup would be.
        """
        right_name = schema.CATEGORY_TO_RIGHT.get(category)
        if not right_name:
            return GraphContext()

        right_description = next(
            (r["description"] for r in schema.CONSUMER_RIGHTS if r["name"] == right_name),
            None,
        )

        remedies = list(schema.CATEGORY_TO_REMEDIES.get(category, []))

        authority_types = {a["name"]: a["type"] for a in schema.AUTHORITIES}
        authorities = [
            {"name": name, "type": authority_types.get(name)}
            for name in schema.authorities_for_category(category)
        ]

        return GraphContext(
            consumer_right=right_name,
            right_description=right_description,
            remedies=remedies,
            authorities=authorities,
            related_laws=list(local_related_laws or []),
        )

    async def get_complaint_graph(self, complaint_id: int) -> dict:
        """
        Returns the Complaint node's direct graph neighborhood: the
        consumer right it falls under and the laws it cites — used by
        the Knowledge Graph dashboard for visualization.

        Neo4j-only (unused by any current call site - the Knowledge
        Graph page gets its per-complaint data from
        get_context_for_category plus the complaint's own retrieved
        laws/predictions/letters/authority-recommendation endpoints
        instead).
        """
        records = await self.client.run_query(
            """
            MATCH (c:Complaint {complaint_id: $complaint_id})
            OPTIONAL MATCH (c)-[:FALLS_UNDER]->(r:ConsumerRight)
            OPTIONAL MATCH (c)-[:CITES]->(l:Law)
            RETURN c.category AS category, r.name AS consumer_right,
                   collect(DISTINCT {law_id: l.law_id, title: l.title}) AS cited_laws
            """,
            {"complaint_id": complaint_id},
        )
        if not records:
            return {"category": None, "consumer_right": None, "cited_laws": []}
        return records[0]


_default_retriever: GraphRetriever | None = None


def get_graph_retriever() -> GraphRetriever:
    """Returns the shared default GraphRetriever instance, creating it on first use."""
    global _default_retriever
    if _default_retriever is None:
        _default_retriever = GraphRetriever()
    return _default_retriever
