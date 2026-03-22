# LinkedIn & ABM Automation Platform

AI-powered LinkedIn profile optimization and Account-Based Marketing outreach platform.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | FastAPI (Python 3.11), SQLAlchemy, Alembic |
| **Frontend** | Next.js 14 (React), Vanilla CSS |
| **AI** | Replicate API (Meta Llama 3 70B) |
| **Database** | PostgreSQL 16 |
| **Cache** | Redis 7 |
| **Infra** | Docker Compose |

## Quick Start

### 1. Clone & Configure

```bash
cp .env.example .env
# Edit .env and add your REPLICATE_API_TOKEN
```

### 2. Start with Docker

```bash
docker compose up --build
```

### 3. Access

- **Frontend Dashboard**: http://localhost:3000
- **Backend API Docs**: http://localhost:8000/docs
- **API Root**: http://localhost:8000

## Features

### 📊 ABM Dashboard
KPI overview with funnel visualization and message pipeline tracking.

### 👤 Profile Audit
AI-powered LinkedIn profile scoring across 5 categories with actionable suggestions and positioning statement generation.

### 📨 Outreach Sequences
Multi-channel outreach sequence builder with AI-generated messaging (LinkedIn DM, email, follow-ups).

### ✋ Manual Intervention
Human-in-the-loop approval queue for AI-generated messages. Approve, reject, or edit before sending.

### 🏢 Target Accounts
Account management with AI-powered discovery. ICP scoring and lead tracking.

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI entry
│   │   ├── config.py          # Settings
│   │   ├── database.py        # SQLAlchemy
│   │   ├── models/            # ORM models
│   │   ├── schemas/           # Pydantic schemas
│   │   ├── agents/            # AI agents
│   │   │   ├── profile_agent.py
│   │   │   └── abm_agent.py
│   │   ├── services/          # Business logic
│   │   └── routers/           # API routes
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/app/               # Next.js pages
│   ├── src/lib/api.js         # API client
│   └── Dockerfile
├── docker-compose.yml
└── .env.example
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET/POST` | `/api/profiles` | Profile CRUD |
| `POST` | `/api/profiles/{id}/audit` | AI profile audit |
| `POST` | `/api/profiles/{id}/positioning` | AI positioning |
| `GET/POST` | `/api/accounts` | Account CRUD |
| `POST` | `/api/accounts/discover` | AI discovery |
| `GET/POST` | `/api/sequences` | Sequence CRUD |
| `POST` | `/api/sequences/{id}/generate` | AI generate steps |
| `PATCH` | `/api/sequences/{id}/steps/{id}/approve` | Approve/reject |
| `GET` | `/api/dashboard/metrics` | Dashboard KPIs |
