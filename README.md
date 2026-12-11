# Portfolio — Shushank Ranjan

**Live:** [shushankranjan.cloud](https://shushankranjan.cloud/) · **GitHub:** [github.com/Shushankranjan](https://github.com/Shushankranjan)

This Cloud & DevOps portfolio is itself a running telemetry system, not a static page. The stats on the hero section (portfolio views, project clicks, messages received, resume downloads, and API latency) are live data flowing through a deployed API and PostgreSQL store.

## Architecture

```text
┌─────────────────────────────────┐
│         React + Vite SPA        │
│   Tailwind · typed API client   │
│   fetch with retry + fallback   │
└────────────────┬────────────────┘
                 │  HTTPS / JSON
                 ▼
┌─────────────────────────────────┐
│         Express REST API        │
│  routes → controllers →         │
│        services → queries       │
│  rate limit · validation ·      │
│  central error handler          │
└────────────────┬────────────────┘
                 │  pg connection pool
                 ▼
┌─────────────────────────────────┐
│            PostgreSQL           │
│  contact messages · telemetry   │
│  events (views/clicks/resumes)  │
└─────────────────────────────────┘
```

## Design decisions

- **Layered API service** — routes only wire URLs, controllers handle HTTP,
  services hold logic, and query modules own the SQL. Each layer has one job,
  so changes stay isolated.
- **Rate limiting** — the contact endpoint sits behind a sliding-window
  limiter keyed by client IP. Abusive traffic gets a clean `429` instead of
  flooding the database.
- **Fire-and-forget telemetry** — page views, project clicks, and resume
  downloads are tracked asynchronously. If a tracking call fails, the user
  never notices; telemetry must never degrade page availability.
- **Graceful degradation** — the frontend API client retries failed requests
  after a short delay to absorb cold starts. If the API stays unreachable,
  the stats panel falls back to an offline state instead of crashing the page.
- **Consistent error contract** — every backend error funnels through one
  middleware that shapes it into the same JSON envelope
  (`{ ok: false, error: "..." }`), so the frontend handles failures in
  exactly one way.
- **Validation at the edge** — incoming payloads are validated before they
  reach business logic or SQL.

## Project structure

```text
├── frontend/                  # React + Vite + Tailwind SPA
│   └── src/
│       ├── app/               # Page and section components
│       │   ├── components/    # SystemStats, ContactForm, ...
│       │   └── pages/         # ProjectsPage, case studies, BlogPage, ...
│       ├── data/              # Portfolio project catalog
│       ├── features/          # Interactive architecture viewer & diagrams
│       ├── lib/               # API client + fetch-with-retry helper
│       └── styles/            # Tailwind setup and theme
└── backend/                   # Express REST API
    └── src/
        ├── routes/            # URL wiring only
        ├── controllers/       # HTTP request/response handling
        ├── services/          # Business logic
        ├── db/                # SQL queries (pg connection pool)
        ├── middleware/        # Rate limiting, error handler
        ├── validators/        # Input validation at the boundary
        └── config/            # Env and database configuration
```

## API endpoints

| Method | Endpoint                 | Purpose                                  |
| ------ | ------------------------ | ---------------------------------------- |
| GET    | `/api/health`            | Health check                             |
| GET    | `/api/stats`             | Live portfolio stats for the hero panel  |
| POST   | `/api/contact`           | Contact form submission (rate limited)   |
| POST   | `/track/page-view`       | Telemetry: page view                     |
| POST   | `/track/project-click`   | Telemetry: project link click            |
| POST   | `/track/resume-download` | Telemetry: resume download               |

## Tech stack

- **Frontend:** React 18, Vite, Tailwind CSS, TypeScript
- **API & Data:** Node.js, Express 5, PostgreSQL (`pg`)
- **Cloud & DevOps Focus:** AWS, Terraform, Kubernetes, Docker, GitHub Actions, Prometheus, Grafana

## Running locally

### Backend API

```bash
cd backend
npm install
# create a .env with at least:
#   DATABASE_URL=postgres://...
#   FRONTEND_URL=http://localhost:5173
npm run dev      # starts on http://localhost:4000
```

### Frontend

```bash
cd frontend
npm install
npm run dev      # starts on http://localhost:5173
```

The frontend reads `VITE_API_BASE_URL`, `VITE_PORTFOLIO_ENV`, and
`VITE_WEB3FORMS_ACCESS_KEY` at build time. Copy `frontend/.env.example` to an
ignored local `.env` for development. Local development defaults to
`http://localhost:4000` if no API URL is set; built deployments have no
localhost fallback.

The GitHub Pages workflow builds the production site. Add the deployed API's
HTTPS origin as the GitHub Actions repository variable `VITE_API_BASE_URL`
(Settings → Secrets and variables → Actions → Variables). The backend must be
deployed separately with its PostgreSQL `DATABASE_URL`, and its `FRONTEND_URL`
must match `https://shushankranjan.cloud` for browser requests to succeed. The
workflow sets `VITE_PORTFOLIO_ENV=production`, enabling telemetry writes. To
enable contact email delivery, add the Web3Forms access key as the GitHub
Actions repository variable `VITE_WEB3FORMS_ACCESS_KEY` in the same Variables
section, then rerun the deployment workflow. Without this variable, the contact
form stays disabled and directs visitors to the email link. The homepage
refreshes its metrics every 30 seconds while connected.

The Web3Forms access key enables contact email delivery independently of the
portfolio API. It is included in the frontend bundle, so do not put private
credentials in `VITE_` variables.
