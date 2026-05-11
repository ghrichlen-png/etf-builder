# ETF Builder

A full-stack web app for building, screening, and backtesting custom ETFs.

## Stack

- **Frontend**: React 18 + Vite + TypeScript + Tailwind CSS + Zustand + Recharts
- **Backend**: FastAPI + SQLAlchemy (async) + PostgreSQL via Supabase
- **Data**: Financial Modeling Prep (FMP) API
- **Auth**: JWT (python-jose)
- **Container**: Docker (backend only — Supabase hosts the DB)

## Project Structure

```
etf-builder/
├── frontend/          # React + Vite app
├── backend/           # FastAPI app
├── docker-compose.yml
├── .env.example
└── README.md
```

## Setup

### 1. Clone and configure environment

```bash
cp .env.example .env
# Fill in DATABASE_URL, SECRET_KEY, and FMP_API_KEY
```

### 2. Backend (local dev)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend (local dev)

```bash
cd frontend
npm install
npm run dev
# Opens at http://localhost:3000
```

### 4. Docker (backend only)

```bash
docker-compose up --build
```

## Environment Variables

| Variable       | Description                                   |
|----------------|-----------------------------------------------|
| `DATABASE_URL` | Supabase PostgreSQL asyncpg connection string |
| `SECRET_KEY`   | Random 32+ char string for JWT signing        |
| `FMP_API_KEY`  | Financial Modeling Prep API key               |
| `VITE_API_URL` | Backend URL consumed by the frontend          |

## API Endpoints

| Method | Path                         | Description              |
|--------|------------------------------|--------------------------|
| POST   | `/auth/register`             | Register a new user      |
| POST   | `/auth/token`                | Login, get JWT           |
| GET    | `/funds`                     | List user's funds        |
| POST   | `/funds`                     | Create a fund            |
| GET    | `/funds/{id}`                | Get fund detail          |
| PATCH  | `/funds/{id}`                | Update fund metadata     |
| DELETE | `/funds/{id}`                | Delete fund              |
| GET    | `/funds/{id}/holdings`       | List holdings            |
| PUT    | `/funds/{id}/holdings`       | Upsert a holding         |
| DELETE | `/funds/{id}/holdings/{hid}` | Remove a holding         |
| POST   | `/funds/{id}/rebalance`      | Normalize weights to 100 |
| POST   | `/screener/run`              | Run screener rules       |
| GET    | `/screener/fields`           | Available filter fields  |
| GET    | `/screener/search`           | Symbol search            |
| POST   | `/backtest/{fund_id}`        | Run backtest             |
| GET    | `/health`                    | Health check             |

## Database

Models are in `backend/app/db/models.py`. To create tables in Supabase:

```python
# One-off script or startup hook:
async with engine.begin() as conn:
    await conn.run_sync(Base.metadata.create_all)
```

Use Alembic for production migration management.
