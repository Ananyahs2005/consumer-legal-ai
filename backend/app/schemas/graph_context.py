"""
Graph context schemas.
"""

from pydantic import BaseModel


class AuthorityNode(BaseModel):
    name: str
    type: str | None = None


class RelatedLawNode(BaseModel):
    law_id: str
    title: str
    section: str | None = None


class GraphContextResponse(BaseModel):
    """Relational legal context retrieved from the Neo4j knowledge graph for a complaint."""

    complaint_id: int
    consumer_right: str | None = None
    right_description: str | None = None
    remedies: list[str] = []
    authorities: list[AuthorityNode] = []
    related_laws: list[RelatedLawNode] = []
