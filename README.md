# TaskFlow

A mini project and task management platform, built as a full-stack web development
internship project at Compu-Vision.

The platform is built around three core entities — **Users**, **Projects**, and **Tasks** —
and is developed one layer of the stack per week.

## Live application

| Part | URL |
| --- | --- |
| Public site | https://taskflow-web-pi.vercel.app |
| Admin CMS | https://taskflow-admin-pied.vercel.app |
| API health check | https://taskflow-api-iota.vercel.app/api/health |

Hosted on Vercel, with a MongoDB Atlas database.

## Repository layout

This is a monorepo. Each part of the stack lives in its own folder so the pieces can be
developed and run independently.

| Folder | Stack | Week |
| --- | --- | --- |
| `backend/` | Node.js + Express + MongoDB REST API | Week 1 |
| `admin/` | React SPA admin CMS | Week 2 |
| `frontend/` | Next.js public site | Week 3 |
| `docs/` | Schema diagrams, API notes, Postman collection | ongoing |

## Tech stack

- **Backend:** Node.js, Express, JWT authentication
- **Database:** MongoDB with Mongoose
- **Front end:** React SPA (admin CMS), Next.js (public site)
- **Tools:** Git & GitHub, Postman, npm

## Getting started

Run each part in its own terminal, starting with the backend.

```bash
# 1. API: http://localhost:5000
cd backend
npm install
cp .env.example .env   # then fill in your values
npm run dev

# 2. Admin CMS: http://localhost:5173
cd admin
npm install
npm run dev

# 3. Public site: http://localhost:3000
cd frontend
npm install
npm run dev
```

Register in the admin, create a project and tick **Show this project and its tasks on
the public website**. It then appears on the public site. Projects are private by default.

## How the parts connect

```
Visitor -> Next.js site  -> /api/public/* (read-only, no login) -+
                                                                 +-> Express API -> MongoDB
Team    -> React admin   -> /api/*        (JWT required) --------+
```

## Tests

```bash
cd backend
npm test
```

The tests need MongoDB running and use a separate `taskflow_test` database.

## Deployment settings

Each folder is its own Vercel project, configured by the `vercel.json` inside it.

| Folder | Vercel project | Environment variables |
| --- | --- | --- |
| `backend/` | `taskflow-api` | `MONGODB_URI` (added by the MongoDB Atlas integration), `DB_NAME`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGINS` (the admin's address) |
| `admin/` | `taskflow-admin` | `VITE_API_URL` (API address, ending in `/api`) |
| `frontend/` | `taskflow-web` | `API_URL` (API address, ending in `/api`), `ADMIN_URL` |

To publish a change, run this inside the folder that changed:

```bash
npx vercel deploy --prod
```

A changed environment variable only takes effect after the next deployment.

## Prerequisites

- Node.js 20+ (developed on 24.19.0)
- MongoDB Community Server running locally on port 27017

## Weekly progress

- **Week 1 — Foundations, Database & Backend API:** repo setup, data model for Users /
  Projects / Tasks, REST CRUD endpoints, JWT authentication, Postman collection.
- **Week 2 — Admin CMS (React):** single-page admin panel consuming the Week 1 API —
  login screen, protected dashboard, and full CRUD for projects and tasks.
- **Week 3 — Public front end (Next.js):** responsive landing page, a dashboard listing
  projects and their tasks from the API, and dynamic project-detail pages.
- **Week 4 — Integration, deployment & final delivery:** all three layers connected,
  security review, deployed to a live URL, final demo and code walkthrough.
