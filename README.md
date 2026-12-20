# ColdChain Logistics

A small cold-chain logistics demo app for managing temperature-controlled truck shipments (Dhaka → Chattogram), incidents, rescue plans, and audit logs.

- **Frontend:** React + Vite + MUI + Redux Toolkit (RTK Query)
- **Backend:** NestJS + TypeORM + PostgreSQL
- **API docs (Swagger):** `http://localhost:3000/api/docs`

## Project structure

```text
.
├── backend/            # NestJS API
├── frontend/           # React (Vite) web app
├── docker-compose.yml  # Full local stack (db + backend + frontend)
└── README.md
```

## Quick start (Docker Compose) — recommended

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/)
- Docker Compose (included with Docker Desktop)

### Run

From the project root:

```bash
docker compose up --build
```

This starts:

- **Postgres** on `localhost:5432`
- **Backend API** on `http://localhost:3000`
- **Frontend app** on `http://localhost:5173`

### Open the app

- Frontend: http://localhost:5173
- Backend API: http://localhost:3000/api
- Swagger docs: http://localhost:3000/api/docs

### Notes

- Database migrations run automatically on backend startup.
- Sample trucks are seeded automatically on backend startup.
- To stop: press `Ctrl+C`, then optionally run `docker compose down` (add `-v` to also remove the database volume).

## Run locally (without Docker)

### Prerequisites

- Node.js 24+ (recommended; matches Dockerfiles)
- npm
- PostgreSQL 17+ (or compatible)

### 1) Start PostgreSQL

Create a database named `coldchain` and make sure it is reachable. Example local connection:

```text
postgres://postgres:postgres@localhost:5432/coldchain
```

### 2) Configure backend environment

Create `backend/.env` (or export the variables in your shell):

```env
# Required
DATABASE_URL=postgres://postgres:postgres@localhost:5432/coldchain

# Optional (defaults)
PORT=3000
FRONTEND_URL=http://localhost:5173
```

You can also copy the example file:

```bash
cp backend/.env.example backend/.env
```

### 3) Start the backend

```bash
cd backend
npm install
npm run start:dev
```

Backend will be available at:

- API: http://localhost:3000/api
- Swagger: http://localhost:3000/api/docs

### 4) Configure frontend environment (optional)

For local Vite dev, you usually **do not need** to set `VITE_API_URL` because Vite proxies `/api` to `http://localhost:3000`.

If you want to set it explicitly, create `frontend/.env`:

```env
# Optional for local dev (leave empty to use Vite /api proxy)
VITE_API_URL=
```

Or copy the example:

```bash
cp frontend/.env.example frontend/.env
```

### 5) Start the frontend

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend will be available at http://localhost:5173.

## Environment variables

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
|---|---:|---|---|
| `DATABASE_URL` | Yes | - | PostgreSQL connection string used by TypeORM |
| `PORT` | No | `3000` | Port the NestJS API listens on |
| `FRONTEND_URL` | No | `http://localhost:5173` | Allowed CORS origin for the frontend |

### Frontend (`frontend/.env`)

| Variable | Required | Default | Description |
|---|---:|---|---|
| `VITE_API_URL` | No | empty | Backend base URL used by the browser. The app calls `${VITE_API_URL}/api`. Leave empty for local Vite dev to use the `/api` proxy. |

### Docker Compose defaults

These are preconfigured in `docker-compose.yml`:

```env
# Postgres
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=coldchain

# Backend
DATABASE_URL=postgres://postgres:postgres@db:5432/coldchain
PORT=3000
FRONTEND_URL=http://localhost:5173

# Frontend
VITE_API_URL=http://localhost:3000
```

## Useful commands

### Backend (`backend/`)

```bash
npm run start:dev   # Start backend in watch mode
npm run build       # Build backend
npm run start       # Run built backend (dist)
npm run test:e2e    # Run e2e tests
```

### Frontend (`frontend/`)

```bash
npm run dev         # Start Vite dev server
npm run build       # Type-check and build
npm run preview     # Preview production build
```

## Troubleshooting

- **Frontend shows “Cannot reach the API”**
  - Make sure backend is running on `http://localhost:3000`.
  - Check `VITE_API_URL` (for local dev it should usually be empty).
  - Check backend CORS `FRONTEND_URL` matches the frontend URL.

- **Backend fails on startup with DB errors**
  - Confirm PostgreSQL is running and `DATABASE_URL` is correct.
  - For Docker, try `docker compose down -v` and then `docker compose up --build` to reset the local DB.

- **Port already in use**
  - Change the host port in `docker-compose.yml`, or stop the process using ports `3000`, `5173`, or `5432`.

- **Docker changes not reflecting**
  - Rebuild with `docker compose up --build`.

## API overview

The backend exposes REST endpoints under `/api` (see Swagger for full details), including:

- `GET /api/trucks` — list trucks
- `POST /api/bookings` — create booking (supports `Idempotency-Key` header)
- `POST /api/telemetry/alerts` — report cooling alert
- `GET /api/incidents` — list incidents
- `POST /api/incidents/:id/plans` — propose rescue plan
- `POST /api/plans/:id/approve` / `POST /api/plans/:id/reject` — decide plan
- `GET /api/audit` — audit log
