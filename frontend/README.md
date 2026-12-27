# TaskFlow Public Site (Week 3)

Next.js site that anyone can open without logging in. It shows the projects
marked as public in the admin, together with their tasks.

## Run it

The backend must already be running on port 5000.

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Landing page with the three latest public projects |
| `/projects` | Public projects and their tasks, with status filter and paging |
| `/projects/[id]` | One project with its tasks grouped by status |

A project is private until its owner ticks **Show this project and its tasks on
the public website** in the admin. Private and missing projects both show the
same "not found" page.

## Environment variables

All are optional locally. See `.env.example`.

| Variable | Purpose |
| --- | --- |
| `API_URL` | Backend address, including `/api` |
| `ADMIN_URL` | Where the "Log in" link goes |
| `SITE_URL` | Public address of this site, used for SEO. Not needed on Vercel |

## How it works

Pages are server components: the Next.js server calls the API and sends finished
HTML to the browser. Data is never cached, so changes made in the admin appear on
the next page load.
