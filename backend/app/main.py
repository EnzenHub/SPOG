from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from apscheduler.schedulers.asyncio import AsyncIOScheduler

from app.config import settings
from app.database import init_db
from app.routes import directorates, departments, applications, incidents, upload, metrics
from app.routes import business_processes, alerts, rag_rules, process_metrics
from app.services.status_engine import recalculate_all_statuses


scheduler = AsyncIOScheduler()


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    print("Database initialized")

    scheduler.add_job(
        recalculate_all_statuses,
        'interval',
        seconds=60,
        id='status_recalculation'
    )
    scheduler.start()
    print("Status calculation scheduler started")

    yield

    scheduler.shutdown()
    print("Scheduler stopped")


app = FastAPI(
    title="SPOG Dashboard API",
    description="Single Pane of Glass IT Operations Dashboard",
    version="2.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Existing routes
app.include_router(directorates.router)
app.include_router(departments.router)
app.include_router(applications.router)
app.include_router(incidents.router)
app.include_router(upload.router)
app.include_router(metrics.router)

# Phase 1 — new routes
app.include_router(business_processes.router)
app.include_router(alerts.router)
app.include_router(rag_rules.router)
app.include_router(process_metrics.router)


@app.get("/")
async def root():
    return {
        "message": "SPOG Dashboard API",
        "version": "2.0.0",
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy"}
