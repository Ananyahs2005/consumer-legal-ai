"""
GraphRAG package.

Builds and queries a Neo4j knowledge graph connecting Complaints, Laws,
Consumer Rights, Authorities, and Remedies — giving the Legal Reasoning
Agent (Module 8) relational context (e.g. "which authority enforces this
right, and what remedies typically follow") that pure vector similarity
search (Module 4/6) cannot express on its own.

Uses Neo4j AuraDB Free per the project's confirmed stack (chosen over a
Docker-based Neo4j instance since Docker isn't available in the target
development environment).
"""
