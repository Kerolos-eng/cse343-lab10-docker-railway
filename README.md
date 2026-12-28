# CSE343 — Lab 10: Docker, Railway & CI/CD

A small **Tasks API** (Express + MongoDB/Mongoose) built for CSE343 Lab 10 to
practice the full path from a laptop to the cloud:

```
localhost:5000  →  Docker image  →  GitHub repo  →  GitHub Actions (CI)
                                              ↘  Railway (deploy)  →  https://…up.railway.app
```

## Lab tasks covered

| # | Task | Where |
|---|------|-------|
| 1 | Dockerize the backend and run it with `docker run -p 5000:5000` | `Dockerfile` |
| 2 | Add MongoDB with Docker Compose (`docker compose up --build`) | `docker-compose.yml` |
| 3 | Read `PORT` and `MONGO_URI` from environment variables | `server.js`, `config/db.js` |
| 4 | Deploy backend + MongoDB on Railway and generate a public domain | Railway project (see report) |
| 5 | Add a `/api/health` test + CI workflow; turn on **Wait for CI** | `tests/health.test.js`, `.github/workflows/ci.yml` |
| 6 | Break the test on purpose, push, confirm Railway skips the deploy — then fix it | Git history + report screenshots |

**Submit:** the Railway URL and screenshots of one green ✓ and one red ✗
GitHub Actions run — both are in the submission report PDF
(`CSE343-Lab10-Submission-Report.pdf`).

## API

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/health` | Health check → `{ "status": "ok" }` |
| GET | `/api/tasks` | List all tasks |
| POST | `/api/tasks` | Create a task (`title` required) |
| GET | `/api/tasks/:id` | Get one task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

## Run locally (plain Node)

```bash
npm install
cp .env.example .env   # adjust MONGO_URI if needed
npm start              # http://localhost:5000/api/health
npm test
```

## Run with Docker (Task 1)

```bash
docker build -t cse343-lab10 .
docker run -p 5000:5000 -e PORT=5000 -e MONGO_URI=mongodb://host.docker.internal:27017/lab10 cse343-lab10
curl http://localhost:5000/api/health
```

> Inside a container `localhost` means the container itself. To reach a
> MongoDB running on your laptop use `host.docker.internal` (Docker Desktop),
> or use Compose below where MongoDB runs in its own container.

## Run with Docker Compose (Task 2)

```bash
docker compose up --build
curl http://localhost:5000/api/health
curl -X POST http://localhost:5000/api/tasks -H 'Content-Type: application/json' \
  -d '{"title":"My first task","description":"via compose"}'
docker compose down
```

## Environment variables (Task 3)

| Variable | Meaning | Local default |
|----------|---------|---------------|
| `PORT` | Port the server listens on (Railway injects it) | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/lab10` |
| `NODE_ENV` | `production` inside Docker/Railway | `development` |
| `CLIENT_URL` | Allowed CORS origin | `*` |

Never commit a real `.env` file — it is listed in `.gitignore` and `.dockerignore`.

## Deploy on Railway (Task 4)

1. Push this repo to GitHub.
2. On [railway.com](https://railway.com) → **New Project → Deploy from GitHub repo** → select this repo.
   Railway detects the `Dockerfile`, builds the image and runs it.
3. **+ New → Database → MongoDB**, then on the backend service set
   `MONGO_URI=${{MongoDB.MONGO_URL}}` (reference variable) in **Variables**.
4. Backend service → **Settings → Networking → Generate Domain** → public HTTPS URL.
5. Verify: `https://<your-domain>/api/health` → `{ "status": "ok" }`.

The server listens on `process.env.PORT` bound to `0.0.0.0`, which is what
Railway requires — a hard-coded `localhost` bind would be unreachable.

## CI/CD (Tasks 5–6)

`.github/workflows/ci.yml` runs on every push/PR to `main`:
`npm ci` → `npm test` → `docker build` check.

With Railway's **Wait for CI** enabled (backend service → Settings), Railway
holds each deployment until the Actions workflows on that commit finish:
green ✓ deploys, red ✗ is skipped. Task 6 demonstrates this by breaking the
health test on purpose (red run, deploy skipped) and then fixing it (green run).

## Project structure

```
.
├── app.js                  # Express app (exported for tests, no listen)
├── server.js               # Entry point: reads PORT/MONGO_URI, listens on 0.0.0.0
├── config/db.js            # Mongoose connection via MONGO_URI
├── models/Task.js          # Task schema
├── routes/taskRoutes.js    # CRUD routes
├── tests/                  # health.test.js + tasks.test.js (supertest + jest)
├── Dockerfile              # node:22-alpine, npm ci --omit=dev, non-root user
├── docker-compose.yml      # api + mongo:7 services
└── .github/workflows/ci.yml
```
