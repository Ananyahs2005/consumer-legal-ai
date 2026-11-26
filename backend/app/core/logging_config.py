"""
Structured logging configuration.
"""

import logging
import sys

from app.core.config import settings


def configure_logging() -> None:
    """Configures the root application logger. Should be called once, at startup."""
    log_level = logging.DEBUG if settings.DEBUG else logging.INFO

    logger = logging.getLogger("consumer_legal_ai")
    logger.setLevel(log_level)

    if logger.handlers:
        return

    handler = logging.StreamHandler(sys.stdout)
    formatter = logging.Formatter(
        fmt="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )
    handler.setFormatter(formatter)
    logger.addHandler(handler)

    logging.getLogger("uvicorn.access").setLevel(logging.WARNING)
    logging.getLogger("sqlalchemy.engine").setLevel(
        logging.INFO if settings.DEBUG else logging.WARNING
    )
