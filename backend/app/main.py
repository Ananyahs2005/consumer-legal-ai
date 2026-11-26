"""
Application entrypoint.

Run locally with:
    uvicorn app.main:app --reload
"""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import settings
from app.core.exceptions import register_exception_handlers
from app.core.logging_config import configure_logging
from app.db.session import init_db
from app.rag.embeddings import get_embedding_model
from app.rag.retriever import legal_retriever

logger = logging.getLogger(__name__)


def _warm_up_rag() -> None:
    """Eagerly loads the embedding model and FAISS index once, at startup.

    Both are normally loaded lazily on first use and then cached for
    the lifetime of the process; this just moves that one-time cost to
    startup instead of the first user request. Best-effort: if the
    index hasn't been built yet (or the embedding model can't be
    loaded, e.g. no internet on a fresh machine), this logs a warning
    and leaves both to their existing lazy-load fallback rather than
    failing application startup.
    """
    try:
        get_embedding_model()
        legal_retriever.warm_up()
        logger.info("RAG warm-up complete: embedding model and FAISS index loaded into memory.")
    except Exception:
        logger.warning(
            "RAG warm-up skipped (embedding model or FAISS index not ready yet) - "
            "it will be loaded lazily on first use instead. If this is unexpected, "
            "run `python -m app.rag.ingest` to build the index.",
            exc_info=True,
        )


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manages startup and shutdown events for the application."""
    configure_logging()
    await init_db()
    _warm_up_rag()
    yield


def create_app() -> FastAPI:
    """Application factory."""
    application = FastAPI(
        title=settings.APP_NAME,
        description=(
            "Intelligent Multi-Agent Consumer Grievance Resolution and "
            "Legal Guidance System using LLMs, RAG, GraphRAG and "
            "Predictive Analytics."
        ),
        version="0.1.0",
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        openapi_url="/api/openapi.json",
        lifespan=lifespan,
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    register_exception_handlers(application)

    application.include_router(api_router, prefix=settings.API_V1_PREFIX)

    @application.get("/api/health", tags=["Health"])
    async def health_check() -> dict:
        """Basic liveness/readiness probe for the backend service."""
        return {
            "success": True,
            "service": settings.APP_NAME,
            "environment": settings.APP_ENV,
            "status": "healthy",
        }

    return application


app = create_app()
