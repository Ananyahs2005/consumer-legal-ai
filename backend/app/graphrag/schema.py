"""
Graph schema.

Defines the node labels, relationship types, uniqueness constraints, and
the curated taxonomy (Consumer Rights, Authorities, Remedies) that forms
the graph's backbone, independent of any specific complaint.

Graph shape:

    (:Law)-[:PROTECTS]->(:ConsumerRight)-[:REMEDIED_BY]->(:Remedy)
    (:Law)-[:ENFORCED_BY]->(:Authority)
    (:Complaint)-[:FALLS_UNDER]->(:ConsumerRight)
    (:Complaint)-[:CITES]->(:Law)

The taxonomy (rights/authorities/remedies, and the category mappings
connecting them) is derived from the same Consumer Protection Act, 2019
provisions documented in datasets/DATASET_SOURCES.md (Module 4) — see
that file for source citations. This module doesn't repeat the legal
citations already captured as Law nodes; it adds the *relational*
structure connecting them.
"""

# ---------------- Uniqueness constraints ----------------
# Run once via GraphBuilder.setup_constraints() (idempotent - Neo4j's
# `IF NOT EXISTS` makes repeated runs safe).

CONSTRAINT_QUERIES = [
    "CREATE CONSTRAINT law_id IF NOT EXISTS FOR (l:Law) REQUIRE l.law_id IS UNIQUE",
    "CREATE CONSTRAINT right_name IF NOT EXISTS FOR (r:ConsumerRight) REQUIRE r.name IS UNIQUE",
    "CREATE CONSTRAINT authority_name IF NOT EXISTS FOR (a:Authority) REQUIRE a.name IS UNIQUE",
    "CREATE CONSTRAINT remedy_name IF NOT EXISTS FOR (rem:Remedy) REQUIRE rem.name IS UNIQUE",
    "CREATE CONSTRAINT complaint_id IF NOT EXISTS FOR (c:Complaint) REQUIRE c.complaint_id IS UNIQUE",
]

# ---------------- Consumer Rights (Section 2(9), CPA 2019) ----------------

CONSUMER_RIGHTS = [
    {"name": "Right to Safety", "description": "Protection against goods/services hazardous to life and property."},
    {"name": "Right to Information", "description": "Right to be informed of quality, quantity, purity, standard, and price."},
    {"name": "Right to Choose", "description": "Assured access to a variety of goods/services at competitive prices."},
    {"name": "Right to be Heard", "description": "Right to have consumer interests receive due consideration at appropriate forums."},
    {"name": "Right to Redressal", "description": "Right to seek redressal against unfair or restrictive trade practices."},
    {"name": "Right to Consumer Awareness", "description": "Right to consumer education and awareness."},
]

# ---------------- Authorities ----------------

AUTHORITIES = [
    {"name": "National Consumer Helpline", "type": "Government Helpline"},
    {"name": "District Consumer Disputes Redressal Commission", "type": "Consumer Commission"},
    {"name": "State Consumer Disputes Redressal Commission", "type": "Consumer Commission"},
    {"name": "National Consumer Disputes Redressal Commission", "type": "Consumer Commission"},
    {"name": "Central Consumer Protection Authority", "type": "Regulatory Authority"},
]

# ---------------- Remedies ----------------

REMEDIES = [
    {"name": "Refund"},
    {"name": "Replacement"},
    {"name": "Removal of Defect"},
    {"name": "Compensation"},
    {"name": "Withdrawal of Hazardous Goods"},
    {"name": "Cessation of Unfair Trade Practice"},
    {"name": "Punitive Damages"},
]

# ---------------- Category -> Right / Remedies / Authority mappings ----------------
# Keys match app.agents.complaint_analysis_agent.ALLOWED_CATEGORIES.

CATEGORY_TO_RIGHT: dict[str, str] = {
    "Defective Product": "Right to Safety",
    "Refund Issue": "Right to Redressal",
    "Replacement Issue": "Right to Redressal",
    "Delivery Issue": "Right to Redressal",
    "Service Deficiency": "Right to Redressal",
    "Unfair Trade Practice": "Right to be Heard",
    "Billing or Overcharging": "Right to Information",
    "Other": "Right to Consumer Awareness",
}

CATEGORY_TO_REMEDIES: dict[str, list[str]] = {
    "Defective Product": ["Removal of Defect", "Replacement", "Refund"],
    "Refund Issue": ["Refund", "Compensation"],
    "Replacement Issue": ["Replacement", "Refund"],
    "Delivery Issue": ["Compensation", "Refund"],
    "Service Deficiency": ["Compensation", "Cessation of Unfair Trade Practice"],
    "Unfair Trade Practice": ["Cessation of Unfair Trade Practice", "Punitive Damages"],
    "Billing or Overcharging": ["Refund", "Compensation"],
    "Other": ["Compensation"],
}

# Every category's first escalation point is the National Consumer
# Helpline (per datasets/national_consumer_helpline_guidelines.json),
# followed by the District Commission for formal proceedings.
DEFAULT_AUTHORITIES = ["National Consumer Helpline", "District Consumer Disputes Redressal Commission"]

CATEGORY_TO_AUTHORITIES: dict[str, list[str]] = {
    "Unfair Trade Practice": ["National Consumer Helpline", "Central Consumer Protection Authority"],
}


def authorities_for_category(category: str) -> list[str]:
    """Returns the recommended authority names for a given complaint category."""
    return CATEGORY_TO_AUTHORITIES.get(category, DEFAULT_AUTHORITIES)
