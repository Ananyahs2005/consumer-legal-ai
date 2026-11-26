"""
Graph builder.

Populates the Neo4j graph: uniqueness constraints, the static taxonomy
(Consumer Rights, Authorities, Remedies, and their relationships), Law
nodes sourced from the same datasets ingested into FAISS in Module 4,
and per-complaint sync (creating/updating a Complaint node and linking
it to its category's ConsumerRight and any RetrievedLaw records).

All writes use `MERGE` (not `CREATE`), so every method here is safe to
run repeatedly without creating duplicate nodes/relationships.
"""

from app.graphrag import schema
from app.graphrag.neo4j_client import Neo4jClient, get_neo4j_client


class GraphBuilder:
    """Builds and syncs the Neo4j knowledge graph."""

    def __init__(self, client: Neo4jClient | None = None) -> None:
        self.client = client or get_neo4j_client()

    async def setup_constraints(self) -> None:
        """Creates uniqueness constraints for every node label. Idempotent."""
        for query in schema.CONSTRAINT_QUERIES:
            await self.client.run_query(query)

    async def ingest_taxonomy(self) -> None:
        """
        Creates the static taxonomy nodes (ConsumerRight, Authority,
        Remedy) and the category-driven relationships connecting them.
        Independent of any specific complaint or law text.
        """
        for right in schema.CONSUMER_RIGHTS:
            await self.client.run_query(
                "MERGE (r:ConsumerRight {name: $name}) SET r.description = $description",
                {"name": right["name"], "description": right["description"]},
            )

        for authority in schema.AUTHORITIES:
            await self.client.run_query(
                "MERGE (a:Authority {name: $name}) SET a.type = $type",
                {"name": authority["name"], "type": authority["type"]},
            )

        for remedy in schema.REMEDIES:
            await self.client.run_query("MERGE (rem:Remedy {name: $name})", {"name": remedy["name"]})

        # ConsumerRight -[:REMEDIED_BY]-> Remedy, derived from the category mappings.
        for category, right_name in schema.CATEGORY_TO_RIGHT.items():
            for remedy_name in schema.CATEGORY_TO_REMEDIES.get(category, []):
                await self.client.run_query(
                    """
                    MATCH (r:ConsumerRight {name: $right_name})
                    MATCH (rem:Remedy {name: $remedy_name})
                    MERGE (r)-[:REMEDIED_BY]->(rem)
                    """,
                    {"right_name": right_name, "remedy_name": remedy_name},
                )

    async def ingest_laws(self, law_records: list[dict]) -> int:
        """
        Creates Law nodes from the dataset records (same records used by
        Module 4's FAISS ingestion — see app.rag.chunking.load_all_datasets),
        and connects each Law to its category's ConsumerRight and the
        category's recommended authorities.

        Returns the number of Law nodes created/updated.
        """
        count = 0
        for record in law_records:
            await self.client.run_query(
                """
                MERGE (l:Law {law_id: $law_id})
                SET l.title = $title, l.section = $section, l.category = $category,
                    l.source_name = $source_name, l.source_url = $source_url
                """,
                {
                    "law_id": record["id"],
                    "title": record.get("title", ""),
                    "section": record.get("section", record.get("source_type", "")),
                    "category": record.get("category", ""),
                    "source_name": record.get("source_name", ""),
                    "source_url": record.get("source_url", ""),
                },
            )
            count += 1

            category = record.get("category")
            right_name = schema.CATEGORY_TO_RIGHT.get(category)
            if right_name:
                await self.client.run_query(
                    """
                    MATCH (l:Law {law_id: $law_id})
                    MATCH (r:ConsumerRight {name: $right_name})
                    MERGE (l)-[:PROTECTS]->(r)
                    """,
                    {"law_id": record["id"], "right_name": right_name},
                )

            for authority_name in schema.authorities_for_category(category or ""):
                await self.client.run_query(
                    """
                    MATCH (l:Law {law_id: $law_id})
                    MATCH (a:Authority {name: $authority_name})
                    MERGE (l)-[:ENFORCED_BY]->(a)
                    """,
                    {"law_id": record["id"], "authority_name": authority_name},
                )

        return count

    async def sync_complaint(
        self, *, complaint_id: int, category: str | None, cited_law_ids: list[str] | None = None
    ) -> None:
        """
        Creates or updates a Complaint node and links it to its
        category's ConsumerRight (if a category is set) and to any Law
        nodes it cites (typically the Module 6 RetrievedLaw results).
        """
        await self.client.run_query(
            "MERGE (c:Complaint {complaint_id: $complaint_id}) SET c.category = $category",
            {"complaint_id": complaint_id, "category": category},
        )

        if category:
            right_name = schema.CATEGORY_TO_RIGHT.get(category)
            if right_name:
                await self.client.run_query(
                    """
                    MATCH (c:Complaint {complaint_id: $complaint_id})
                    MATCH (r:ConsumerRight {name: $right_name})
                    MERGE (c)-[:FALLS_UNDER]->(r)
                    """,
                    {"complaint_id": complaint_id, "right_name": right_name},
                )

        for law_id in cited_law_ids or []:
            await self.client.run_query(
                """
                MATCH (c:Complaint {complaint_id: $complaint_id})
                MATCH (l:Law {law_id: $law_id})
                MERGE (c)-[:CITES]->(l)
                """,
                {"complaint_id": complaint_id, "law_id": law_id},
            )
