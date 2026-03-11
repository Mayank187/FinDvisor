<div align="center">

# 💰 Findvisor

### Your Personal AI-Powered Financial Advisor

A privacy-first, self-hosted personal finance application that tracks your complete financial life — income, expenses, savings, investments, liabilities, goals, and budgets — with intelligent AI-driven insights powered by a local Ollama LLM.

&nbsp;

![Python](https://img.shields.io/badge/Python-3.12+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![Ollama](https://img.shields.io/badge/Ollama-000000?style=for-the-badge&logo=ollama&logoColor=white)

</div>

&nbsp;

---

## Table of Contents

- [What is Findvisor?](#what-is-findvisor)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Setup & Installation](#setup--installation)
- [Configuration](#configuration)
- [API Overview](#api-overview)
- [LLM Integration](#llm-integration)
- [Modules](#modules)
- [Project Structure](#project-structure)
- [Architectural Decisions & Tradeoffs](#architectural-decisions--tradeoffs)
- [Security & Privacy](#security--privacy)
- [Future Enhancements](#future-enhancements)
- [Troubleshooting](#troubleshooting)

---

## What is Findvisor?

Findvisor is a **local-first, single-user personal finance operating system** designed for a working professional in India. It goes beyond simple expense tracking — it acts as your personal CFO.

**What it does:**
- Tracks your complete financial life across accounts, categories, and time
- Organizes spending, income, savings, investments, and liabilities clearly
- Provides intelligent AI-driven analysis, recommendations, and coaching
- Highlights risks, wasteful spending, and missed opportunities
- Helps you reach financial goals with projections and planning tools
- Generates actionable insights and monthly review summaries
- Supports conversational Q&A about your finances

**What it doesn't do:**
- Never sends data to cloud services — everything stays on your machine/LAN
- Never provides certified financial advice — clearly labels AI output as guidance
- Never auto-commits AI suggestions — all changes require your confirmation
- Never connects to bank APIs — all data entry is manual (your data, your control)

---

## Key Features

| Module | Description |
|--------|-------------|
| **Dashboard** | At-a-glance view of your financial health — balances, spending, savings rate, budget status, goals, upcoming bills, AI summary |
| **Transactions** | Full CRUD with smart filters, pagination, search, category assignment, payment method tracking (UPI, Card, Cash, etc.) |
| **Accounts** | Track multiple accounts — savings, current, credit cards, wallets, cash, investment, emergency fund |
| **Budgets** | Monthly category budgets with progress tracking, alerts at thresholds, AI budget coaching |
| **Goals** | Financial goal planning — house, car, emergency fund, retirement — with AI feasibility checks and projections |
| **Subscriptions** | Track recurring bills — rent, OTT, SIPs, insurance, utilities — with yearly cost analysis |
| **Investments** | Track SIP, mutual funds, stocks, FD, PPF, EPF, NPS, gold — portfolio allocation and returns |
| **Liabilities** | Loan and EMI tracking — home loan, vehicle, personal, credit card dues — with payoff projections |
| **AI Advisor** | Conversational chat grounded in your actual financial data — ask questions, get insights |
| **Insights Engine** | AI-generated anomaly detection, budget warnings, savings opportunities, coaching suggestions |
| **Reports** | Spending analysis, income vs expense trends, category breakdowns, savings rate charts |
| **Financial Health Score** | Weighted scoring (0-100) across savings, debt, budgets, goals, investments — with improvement actions |
| **Forecasting** | What-if scenarios — goal timelines, loan prepayment impact, affordability checks, emergency runway |
| **Import/Export** | CSV import for transactions, CSV/JSON export for backup |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         YOUR BROWSER                                │
│                                                                     │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │                    React Frontend (Vite)                       │  │
│  │  Dashboard │ Transactions │ Budgets │ AI Chat │ Reports │ ... │  │
│  │  TanStack Query + Recharts + Tailwind CSS + TypeScript        │  │
│  └──────────────────────────┬────────────────────────────────────┘  │
│                             │ /api/* (proxied)                      │
└─────────────────────────────┼───────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     FastAPI Backend (:8000)                          │
│                                                                     │
│  ┌──────────┐  ┌──────────────┐  ┌─────────────┐  ┌────────────┐  │
│  │ Routers  │→ │  Services    │→ │  LLM Layer  │→ │  Ollama    │  │
│  │ (REST)   │  │  (Analytics, │  │  (Client +  │  │  HTTP API  │  │
│  │          │  │   Scoring,   │  │   Service + │  │  (remote)  │  │
│  │          │  │   Forecast)  │  │   Prompts)  │  │            │  │
│  └──────────┘  └──────┬───────┘  └─────────────┘  └────────────┘  │
│                       │                                             │
│                       ▼                                             │
│              ┌─────────────────┐                                    │
│              │   SQLAlchemy    │                                    │
│              │   (Async ORM)   │                                    │
│              └────────┬────────┘                                    │
│                       │                                             │
│                       ▼                                             │
│              ┌─────────────────┐                                    │
│              │    SQLite DB    │                                    │
│              │  (findvisor.db) │                                    │
│              └─────────────────┘                                    │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP (LAN)
                              ▼
                    ┌───────────────────┐
                    │   Ollama Server   │
                    │  (another laptop) │
                    │  :11434           │
                    │  qwen3.5:4b       │
                    └───────────────────┘
```

### Data Flow

1. **User interacts** with the React frontend (dashboard, forms, chat)
2. **Frontend calls** `/api/*` endpoints — Vite proxies to FastAPI in dev
3. **FastAPI routers** validate input, delegate to service layer
4. **Services** query SQLite via async SQLAlchemy, compute analytics deterministically
5. **LLM layer** (optional) takes computed data + prompt templates → sends to Ollama → returns narrative/insights
6. **Response** flows back through the stack to the UI
7. **All data** stays on your machine. Ollama runs on your LAN. Nothing leaves your network.

### Key Design Principle: Deterministic First, AI Second

All financial calculations (totals, savings rate, health score, projections) are **computed deterministically** in Python. The LLM only **interprets and explains** pre-computed results. If Ollama is unavailable, the app degrades gracefully — you still see all your numbers, just without AI narratives.

---

## Tech Stack

<table>
<tr>
<td width="50%">

### Backend
| Component | Technology |
|-----------|-----------|
| Runtime | Python 3.12+ |
| Framework | FastAPI |
| Server | Uvicorn (ASGI) |
| ORM | SQLAlchemy 2.0 (async) |
| Database | SQLite (via aiosqlite) |
| Validation | Pydantic v2 |
| HTTP Client | httpx (async, for Ollama) |
| Config | python-dotenv + pydantic-settings |
| Package Manager | UV |

</td>
<td width="50%">

### Frontend
| Component | Technology |
|-----------|-----------|
| Library | React 19 |
| Language | TypeScript |
| Bundler | Vite 6 |
| Styling | Tailwind CSS v4 |
| Data Fetching | TanStack Query v5 |
| Routing | React Router v7 |
| Charts | Recharts |
| Icons | lucide-react |
| Dates | date-fns |

</td>
</tr>
</table>

### Why These Choices?

| Decision | Reasoning |
|----------|-----------|
| **SQLite** over PostgreSQL | Zero setup, single file, perfect for single-user local app. Portable — just copy the `.db` file. Can migrate to PostgreSQL later since SQLAlchemy abstracts the dialect. |
| **FastAPI** over Django/Flask | Async-first, auto-generated OpenAPI docs, Pydantic integration, excellent for API-only backends. |
| **Async SQLAlchemy** | Non-blocking DB operations, critical when streaming from Ollama simultaneously. |
| **TanStack Query** over Redux | Handles server state (caching, refetching, pagination) out of the box. No boilerplate. |
| **Tailwind CSS v4** | Utility-first, no CSS files to manage, consistent design, fast iteration. |
| **Recharts** over Chart.js | React-native, composable, excellent TypeScript support. |
| **UV** over pip/poetry | 10-100x faster installs, built-in venv management, modern Python tooling. |
| **SQLite** for dev AND prod | For a single-user local app, SQLite handles the load perfectly. No need for a database server. |

---

## Prerequisites

| Tool | Version | Purpose | Install |
|------|---------|---------|---------|
| **Python** | ≥ 3.11 | Backend runtime | [python.org](https://python.org) |
| **UV** | latest | Python package manager | `pip install uv` |
| **Node.js** | ≥ 18 | Frontend runtime | [nodejs.org](https://nodejs.org) |
| **Ollama** | latest | LLM host (on any machine) | [ollama.com](https://ollama.com) |
| **Docker** | latest | Optional containerization | [docker.com](https://docker.com) |

### Ollama Setup

On the machine that will host the LLM (can be a different laptop on your LAN):

```bash
# Install Ollama
curl -fsSL https://ollama.com/install.sh | sh

# Pull the model
ollama pull qwen3.5:4b

# Verify it's running
curl http://localhost:11434/api/tags
```

> If Ollama runs on a different machine, note its IP address (e.g., `192.168.1.5`). You'll use `http://192.168.1.5:11434` as the `OLLAMA_BASE_URL`.

---

## Setup & Installation

### Option A: Manual Setup (Recommended for Development)

#### Step 1 — Clone & enter the project

```bash
git clone <your-repo-url>
cd Findvisor
```

#### Step 2 — Configure environment

```bash
cp backend/example.env backend/.env
```

Edit `backend/.env`:

```env
DATABASE_URL=sqlite+aiosqlite:///./findvisor.db
OLLAMA_BASE_URL=http://<your-ollama-ip>:11434
OLLAMA_MODEL=qwen3.5:4b
OLLAMA_TIMEOUT=180
OLLAMA_TEMPERATURE=0.4
APP_SECRET=generate-a-random-string-here
CORS_ORIGINS=http://localhost:5173
```

#### Step 3 — Start the backend

```bash
cd backend

# Create virtual environment + install dependencies
uv venv
uv pip install -e .

# Start the server (creates DB + seeds categories on first run)
uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

You should see:

```
12:00:01 │ INFO    │ findvisor │ Config loaded → SQLite database, Ollama at http://192.168.1.5:11434
12:00:01 │ INFO    │ findvisor │ Database initialized, tables created
12:00:01 │ INFO    │ findvisor │ Seeded 30 default categories
12:00:02 │ INFO    │ findvisor │ Ollama reachable → model qwen3.5:4b available
12:00:02 │ INFO    │ findvisor │ Findvisor API ready on port 8000
```

Verify: `curl http://localhost:8000/api/health`

#### Step 4 — Start the frontend

Open a **second terminal**:

```bash
cd frontend

npm install
npm run dev
```

```
  VITE v6.x.x  ready in 400ms

  ➜  Local:   http://localhost:5173/
```

#### Step 5 — Open the app

Navigate to **http://localhost:5173** and start tracking your finances.

&nbsp;

### Option B: Docker Compose

```bash
# Copy env file
cp backend/example.env backend/.env
# Edit backend/.env with your Ollama IP

# Start everything
docker-compose up --build

# App at http://localhost:5173
# API at http://localhost:8000
# Docs at http://localhost:8000/docs
```

---

## Configuration

All configuration is in `backend/.env`:

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | SQLAlchemy database URL | `sqlite+aiosqlite:///./findvisor.db` |
| `OLLAMA_BASE_URL` | Ollama server URL (can be remote) | `http://localhost:11434` |
| `OLLAMA_MODEL` | Model name for generation | `qwen3.5:4b` |
| `OLLAMA_TIMEOUT` | Request timeout in seconds | `180` |
| `OLLAMA_TEMPERATURE` | LLM temperature (0-1) | `0.4` |
| `APP_SECRET` | Secret for session signing | (required) |
| `CORS_ORIGINS` | Allowed CORS origins | `http://localhost:5173` |

### Switching to PostgreSQL

Update `DATABASE_URL` to a PostgreSQL connection string:

```env
DATABASE_URL=postgresql+asyncpg://user:pass@localhost:5432/findvisor
```

And add `asyncpg` to dependencies:

```bash
uv pip install asyncpg
```

The SQLAlchemy models are dialect-agnostic — no other code changes needed.

---

## API Overview

The backend exposes a RESTful API. Full interactive docs are available at **http://localhost:8000/docs** (Swagger UI).

| Group | Prefix | Key Endpoints |
|-------|--------|---------------|
| **Health** | `/api/health` | `GET /` system check, `GET /financial-score` |
| **Dashboard** | `/api/dashboard` | `GET /?month=YYYY-MM` aggregated overview |
| **Accounts** | `/api/accounts` | CRUD for bank accounts, wallets, etc. |
| **Transactions** | `/api/transactions` | CRUD with filtering, pagination, search |
| **Categories** | `/api/categories` | List/manage expense & income categories |
| **Budgets** | `/api/budgets` | CRUD + `GET /summary?month=` |
| **Goals** | `/api/goals` | CRUD with projections |
| **Subscriptions** | `/api/subscriptions` | CRUD for recurring bills |
| **Investments** | `/api/investments` | CRUD + `GET /summary` portfolio view |
| **Liabilities** | `/api/liabilities` | CRUD for loans & EMIs |
| **Reports** | `/api/reports` | Spending, income-vs-expense, trends, savings rate |
| **AI Advisor** | `/api/advisor` | `POST /chat`, `GET /sessions`, `GET /sessions/{id}` |
| **Insights** | `/api/insights` | `GET /`, `POST /generate`, `PUT /{id}/read` |
| **Import/Export** | `/api/data` | `POST /import/csv`, `GET /export/transactions` |
| **Settings** | `/api/settings` | `GET /`, `PUT /` |

### Example API Calls

```bash
# Add an account
curl -X POST http://localhost:8000/api/accounts \
  -H "Content-Type: application/json" \
  -d '{"name": "HDFC Savings", "type": "savings", "institution": "HDFC Bank", "opening_balance": 50000}'

# Add a transaction
curl -X POST http://localhost:8000/api/transactions \
  -H "Content-Type: application/json" \
  -d '{"date": "2026-03-09", "amount": 450, "type": "expense", "category_id": 1, "account_id": 1, "description": "Lunch at office", "payment_method": "upi"}'

# Get dashboard
curl http://localhost:8000/api/dashboard?month=2026-03

# Ask AI advisor
curl -X POST http://localhost:8000/api/advisor/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Am I spending too much on food this month?"}'

# Financial health score
curl http://localhost:8000/api/health/financial-score
```

---

## LLM Integration

### How It Works

Findvisor uses a **structured, grounded approach** to LLM integration:

```
┌──────────────┐     ┌───────────────┐     ┌──────────────┐     ┌─────────┐
│  User Query  │ ──► │  DB Queries   │ ──► │   Prompt     │ ──► │ Ollama  │
│              │     │  (computed    │     │   Template   │     │ (LLM)   │
│              │     │   facts)      │     │   + Data     │     │         │
└──────────────┘     └───────────────┘     └──────────────┘     └────┬────┘
                                                                     │
                                                                     ▼
                                                              ┌─────────────┐
                                                              │  AI Output  │
                                                              │  (labeled   │
                                                              │   guidance) │
                                                              └─────────────┘
```

1. **Gather facts** — query DB, compute totals, averages, trends
2. **Build prompt** — fill template with structured financial data
3. **Call Ollama** — send to the configured model
4. **Validate** — check response makes sense
5. **Return** — clearly labeled as AI guidance, not certified advice

### Safety Rules

- The LLM **never** computes financial numbers — all math is deterministic Python
- The LLM **explains and interprets** pre-computed results
- If Ollama is down, the app shows raw numbers without AI narratives
- All AI outputs carry a disclaimer banner
- Transaction categorization uses confidence scores — low-confidence suggestions require review
- No investment returns are guaranteed — all projections are clearly labeled

### Prompt Templates

Located in `backend/prompts/`:

| Template | Used For |
|----------|----------|
| `advisor_chat_system.txt` | System prompt for financial advisor chat |
| `transaction_categorizer.txt` | Suggesting categories for transactions |
| `monthly_summary.txt` | Generating month-end narrative summaries |
| `budget_coach.txt` | Budget coaching and optimization advice |
| `goal_feasibility.txt` | Goal feasibility analysis |
| `anomaly_explainer.txt` | Explaining unusual spending patterns |

### Swapping the LLM Provider

The `OllamaClient` class in `backend/app/llm/client.py` is the only code that touches the Ollama HTTP API. To use a different provider:

1. Create a new client class with the same `generate()` and `stream()` interface
2. Update `LLMService` to use the new client
3. No other code changes needed

---

## Modules

### Dashboard
The dashboard provides an at-a-glance financial overview with stat cards (balance, income, expenses, savings rate), spending breakdown pie chart, budget progress bars, income vs expense trends, goal progress, upcoming bills, and an AI-generated monthly summary.

### Transactions
Full transaction management with date, amount, type (expense/income/transfer/refund), category, account, merchant, payment method (UPI, Card, Bank Transfer, Cash, Wallet, EMI), tags, and notes. Filterable by every field. Paginated. Category auto-suggest via AI.

### Budgets
Monthly category budgets with real-time spent tracking (computed from actual transactions). Progress bars turn amber at 75% and red at 90%+. AI budget coaching available.

### Goals
Track financial goals with target amounts, dates, monthly contributions. AI feasibility check projects whether you'll hit the goal on time and suggests adjustments.

### Financial Health Score
Weighted scoring algorithm:
- Savings Rate (20%) — higher savings = higher score
- Emergency Fund (15%) — months of expenses covered
- Budget Adherence (15%) — percentage of budgets within limit
- Debt Burden (15%) — debt-to-income proxy
- Goal Funding (10%) — average goal completion percentage
- Investment Regularity (10%) — consistent investment contributions
- Subscription Load (5%) — subscriptions as percentage of income
- Net Worth Growth (10%) — positive trajectory

### Forecasting
Deterministic calculators for:
- Goal timeline projection
- Loan prepayment impact analysis
- Savings projection over N months
- Emergency fund runway (months of expenses covered)
- Purchase affordability check

---

## Project Structure

```
Findvisor/
│
├── backend/                          # ── Python / FastAPI ──
│   ├── app/
│   │   ├── main.py                   # FastAPI app, startup, middleware
│   │   ├── config.py                 # Environment config (pydantic-settings)
│   │   ├── database.py               # Async SQLAlchemy engine + session
│   │   ├── seed.py                   # Default categories seeder
│   │   ├── models/                   # SQLAlchemy ORM models
│   │   │   ├── account.py
│   │   │   ├── transaction.py
│   │   │   ├── category.py
│   │   │   ├── budget.py
│   │   │   ├── goal.py
│   │   │   ├── subscription.py
│   │   │   ├── investment.py
│   │   │   ├── liability.py
│   │   │   ├── insight.py
│   │   │   └── chat.py
│   │   ├── schemas/                  # Pydantic request/response schemas
│   │   │   ├── account.py
│   │   │   ├── transaction.py
│   │   │   ├── category.py
│   │   │   ├── budget.py
│   │   │   ├── goal.py
│   │   │   ├── subscription.py
│   │   │   ├── investment.py
│   │   │   ├── liability.py
│   │   │   ├── dashboard.py
│   │   │   ├── chat.py
│   │   │   ├── report.py
│   │   │   └── common.py
│   │   ├── routers/                  # API route handlers
│   │   │   ├── accounts.py
│   │   │   ├── transactions.py
│   │   │   ├── categories.py
│   │   │   ├── budgets.py
│   │   │   ├── goals.py
│   │   │   ├── subscriptions.py
│   │   │   ├── investments.py
│   │   │   ├── liabilities.py
│   │   │   ├── dashboard.py
│   │   │   ├── advisor.py
│   │   │   ├── reports.py
│   │   │   ├── insights.py
│   │   │   ├── health.py
│   │   │   ├── import_export.py
│   │   │   └── settings.py
│   │   ├── services/                 # Business logic
│   │   │   ├── analytics.py          # Financial computations
│   │   │   ├── scoring.py            # Health score algorithm
│   │   │   └── forecasting.py        # Projections & scenarios
│   │   └── llm/                      # LLM abstraction layer
│   │       ├── client.py             # Ollama HTTP client
│   │       └── service.py            # LLM service (prompt building + calling)
│   ├── prompts/                      # Prompt templates for LLM tasks
│   │   ├── advisor_chat_system.txt
│   │   ├── transaction_categorizer.txt
│   │   ├── monthly_summary.txt
│   │   ├── budget_coach.txt
│   │   ├── goal_feasibility.txt
│   │   └── anomaly_explainer.txt
│   ├── pyproject.toml
│   ├── example.env
│   └── Dockerfile
│
├── frontend/                         # ── React / TypeScript ──
│   ├── src/
│   │   ├── main.tsx                  # React mount + providers
│   │   ├── App.tsx                   # Routes + layout
│   │   ├── index.css                 # Tailwind + custom styles
│   │   ├── types/
│   │   │   └── index.ts             # All TypeScript types
│   │   ├── api/
│   │   │   └── client.ts            # API client functions
│   │   ├── hooks/
│   │   │   └── useApi.ts            # TanStack Query hooks
│   │   ├── utils/
│   │   │   └── format.ts            # Currency, date, number formatters
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Sidebar.tsx       # Navigation sidebar
│   │   │   │   └── Layout.tsx        # Page layout wrapper
│   │   │   ├── ui/
│   │   │   │   ├── Card.tsx
│   │   │   │   ├── Modal.tsx
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Input.tsx
│   │   │   │   ├── Table.tsx
│   │   │   │   ├── Badge.tsx
│   │   │   │   └── StatCard.tsx
│   │   │   └── charts/
│   │   │       ├── SpendingChart.tsx
│   │   │       ├── IncomeExpenseChart.tsx
│   │   │       └── TrendChart.tsx
│   │   └── pages/
│   │       ├── Dashboard.tsx
│   │       ├── Transactions.tsx
│   │       ├── Accounts.tsx
│   │       ├── Budgets.tsx
│   │       ├── Goals.tsx
│   │       ├── Subscriptions.tsx
│   │       ├── Investments.tsx
│   │       ├── Liabilities.tsx
│   │       ├── Reports.tsx
│   │       ├── Advisor.tsx
│   │       ├── Insights.tsx
│   │       └── Settings.tsx
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── Dockerfile
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## Architectural Decisions & Tradeoffs

| Decision | Tradeoff | Why We Chose It |
|----------|----------|-----------------|
| **SQLite** instead of PostgreSQL | No concurrent writes, limited full-text search | Single user = no concurrency issues. Zero ops overhead. File-based backup. Can migrate to PG later via SQLAlchemy. |
| **No auth** (single user) | Anyone on your LAN could access it | This is a personal tool on a trusted network. Adding auth would slow daily use. Optional passcode can be added. |
| **Manual data entry** (no bank sync) | More work for the user | Full control, no third-party API dependencies, no credential sharing, true privacy. |
| **LLM on separate machine** | Network dependency | Keeps the main machine responsive during inference. Ollama can serve multiple apps. |
| **No historical snapshots** for net worth | Can't show "net worth as of 3 months ago" accurately | Would require a scheduled job + snapshot table. Marked as TODO. Current approach uses current balances. |
| **SSE streaming** for chat | More complex than simple request/response | Much better UX — user sees tokens arrive in real-time rather than waiting 30+ seconds for a response. |
| **Budget spent = dynamic query** | Slightly slower than cached | Always accurate. No stale data. For a single user's data volume, the query is fast. |
| **Prompt templates as files** | Could use a template engine | Plain text files are easy to edit, version-control, and customize without touching code. |

---

## Security & Privacy

- **Local-only architecture** — database file sits on your machine, LLM runs on your LAN
- **No external API calls** — zero data leaves your network (unless you configure a cloud LLM)
- **Backend proxies all LLM calls** — frontend never talks to Ollama directly
- **Input validation** — all user input validated via Pydantic schemas
- **CORS configured** — restricted to frontend origin in production
- **No sensitive data in logs** — LLM prompts/responses log metadata only (not full content)
- **`.env` gitignored** — secrets never committed
- **No telemetry, analytics, or tracking** — zero external dependencies at runtime
- **SQLite file** — back it up by simply copying `findvisor.db`

---

## Future Enhancements

These are marked as `TODO` in the codebase where relevant:

- [ ] **Historical net worth snapshots** — scheduled job to record daily/weekly snapshots
- [ ] **Receipt/attachment uploads** — link photos of receipts to transactions
- [ ] **Multi-currency support** — handle USD, EUR alongside INR
- [ ] **Bank statement PDF parsing** — auto-extract transactions from bank PDFs
- [ ] **Tax-aware summaries** — 80C, 80D, HRA calculations for Indian tax filing
- [ ] **Split transactions** — split a single payment across multiple categories
- [ ] **Recurring transaction auto-creation** — auto-generate transactions from subscription templates
- [ ] **Monthly review wizard** — guided step-by-step month-end review workflow
- [ ] **Notification system** — alerts for budget thresholds, upcoming bills, goal milestones
- [ ] **PWA support** — installable as a mobile app for quick expense entry
- [ ] **Passcode/PIN login** — optional authentication layer
- [ ] **Data backup scheduler** — automatic periodic DB backup
- [ ] **Duplicate transaction detection** — ML-based similarity matching
- [ ] **Custom dashboard widgets** — drag-and-drop dashboard customization

---

## Troubleshooting

### Backend won't start

```bash
# Check Python version (need 3.11+)
python --version

# Reinstall dependencies
cd backend && uv venv && uv pip install -e .

# Check .env exists
cat backend/.env
```

### "Cannot connect to Ollama"

- Verify Ollama is running: `curl http://<ollama-ip>:11434/api/tags`
- Check the IP in `backend/.env`
- Ensure port 11434 is not blocked by firewall
- The app works without Ollama — AI features just won't be available

### Frontend can't reach backend

- Backend must be running on port 8000
- Check `curl http://localhost:8000/api/health`
- Vite proxy is configured for `/api/*` → `localhost:8000`

### Database issues

```bash
# Delete and recreate the database
rm backend/findvisor.db
# Restart backend — it will recreate tables and seed data
```

### Slow AI responses

- Larger models = better quality but slower
- `qwen3.5:4b` is fast but may produce simpler outputs
- Try `qwen3.5:9b` or `qwen3.5:14b` if you have VRAM
- Adjust `OLLAMA_TIMEOUT` if requests time out

---

<div align="center">

**Built for personal use. Your data. Your machine. Your financial freedom.**

*Findvisor is not a licensed financial advisor. All AI-generated content is educational guidance, not certified financial advice.*

</div>
"# FinDvisor" 
