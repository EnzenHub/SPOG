# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SPOG (Single Pane of Glass) Dashboard — an IT operations monitoring application for Enzen Global. Provides hierarchical visibility into directorates → departments → applications → incidents with real-time health status rollup.

## Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, shadcn/ui, React Query, Recharts
- **Backend**: FastAPI, Python 3.11+, Beanie ODM (async MongoDB), APScheduler
- **Database**: MongoDB 7.0
- **Infrastructure**: Docker Compose

## Commands

### Docker (recommended)
```bash
docker-compose up -d          # Start all services
docker-compose up --build     # Rebuild and start
docker-compose down -v        # Stop and remove volumes
docker-compose logs -f        # View logs
```

### Frontend (in `frontend/`)
```bash
npm install
npm run dev       # Dev server on :3000
npm run build
npm run lint
```

### Backend (in `backend/`)
```bash
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## Environment Setup

Copy `.env.example` to `.env` and set:
```
MONGODB_URL=mongodb://mongodb:27017
DATABASE_NAME=spog
NEXT_PUBLIC_API_URL=http://localhost:8000
```

For frontend dev, create `frontend/.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Architecture

### Backend (`backend/app/`)

| Path | Purpose |
|------|---------|
| `main.py` | FastAPI app init, CORS, APScheduler (60s status recalc), router registration |
| `models/` | Beanie ODM document schemas for Directorate, Department, Application, Incident |
| `routes/` | REST endpoints — directorates, departments, applications, incidents, metrics, upload |
| `services/status_engine.py` | Status rollup logic (worst-case propagation up the hierarchy) |
| `services/data_ingestion.py` | Pandas-based Excel parsing for bulk import |
| `config.py` | Pydantic settings |
| `database.py` | Motor/Beanie async MongoDB init |

API base: `/api/v1/` — Swagger UI at `/docs`

### Frontend (`frontend/`)

| Path | Purpose |
|------|---------|
| `app/page.tsx` | Home — directorate grid, auto-refreshes every 60s via React Query |
| `app/directorate/[id]/page.tsx` | Detail view — departments, apps, incidents, charts |
| `app/layout.tsx` | Root layout with header |
| `app/providers.tsx` | React Query client provider |
| `components/` | DirectorateCard, DepartmentCard, ApplicationCard, IncidentTable, MetricsCard, SeverityChart, ServiceVolumeChart, StatusBadge |
| `lib/api.ts` | Axios client wrapper for all API calls |
| `lib/types.ts` | TypeScript interfaces matching backend models |
| `lib/utils.ts` | Shared utilities |

### Status Calculation Logic

APScheduler runs every 60 seconds:
1. Application status ← highest-priority open incident (P1→CRITICAL, P2→WARNING, P3/P4→HEALTHY)
2. Department status ← worst application status
3. Directorate status ← worst department status

### Data Import

Excel upload via `/api/v1/upload` — two templates in `sample_data/`:
- `mapping.xlsx` — hierarchy (directorates/departments/applications)
- `incidents.xlsx` — incident records

Generate sample data: `python sample_data/create_sample_data.py`
