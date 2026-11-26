"""
SQLAlchemy declarative base.

Every ORM model in the application must inherit from `Base` defined
here. Keeping a single shared base in one place is required for Alembic
autogenerate migrations to detect all models correctly.
"""

from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Shared declarative base class for all ORM models."""

    pass
