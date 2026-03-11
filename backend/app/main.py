"""Findvisor API – FastAPI application entry point."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import init_db
from app.llm.client import OllamaClient
from app.llm.service import LLMService

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s │ %(levelname)-7s │ %(name)s │ %(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger("findvisor")

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info(
        "Config loaded → DB=%s, Ollama=%s, Model=%s",
        "SQLite" if "sqlite" in settings.DATABASE_URL else "PostgreSQL",
        settings.OLLAMA_BASE_URL,
        settings.OLLAMA_MODEL,
    )

    await init_db()
    logger.info("Database initialized, tables created")

    # LLM setup
    llm_service = LLMService()
    app.state.llm = llm_service
    healthy = await llm_service.client.health_check()
    if healthy:
        logger.info("Ollama reachable → model %s available", settings.OLLAMA_MODEL)
    else:
        logger.warning("Ollama NOT reachable at %s — AI features will be unavailable", settings.OLLAMA_BASE_URL)

    logger.info("Findvisor API ready")
    yield


app = FastAPI(title="Findvisor API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Import and include all routers
from app.routers import api_router  # noqa: E402

app.include_router(api_router)


@app.get("/")
async def root():
    return {"name": "Findvisor API", "version": "0.1.0"}
