# Publish on Grok Build Apps

This project is set up to deploy like [Scholar Lens](https://scholar-lens.apps.grok.bot/) on **apps.grok.bot**.

## Prerequisites

- Grok Build **paid plan** with **Cloud Agents** and **Apps** enabled
- GitHub repo pushed: `https://github.com/TalasCode/scholar-analytics`
- Local UI work committed on `main`

## Deploy (Cloud Agent only)

App publishing is **not** available from a local-only agent. Use a **Cloud** agent:

1. Open [cursor.com/agents](https://cursor.com/agents) (or Grok Bot) and start a **Cloud** agent on `TalasCode/scholar-analytics` / `main`.
2. Send a prompt like:

   ```text
   Deploy this repo as a public Grok App named scholar-analytics (or scholar-lens style).
   Use cursor-app.json managed Postgres and migrations/*.sql.
   Serve the Next.js frontend on the public URL with API on the same origin (/api → FastAPI backend).
   Match behavior of https://scholar-lens.apps.grok.bot/ including HTML import when Scholar blocks live fetch.
   Prepare the app tray for preview, then list anything I must set in App Secrets before publish.
   ```

3. When the agent finishes, open the **preview tray**, test analyze + import, then **Publish**.
4. Choose your URL slug (for example `scholar-analytics.apps.grok.bot`).
5. In the app **Access** panel, set visibility to **Public** (if your plan/team allows it).
6. Fix any security review findings and publish again until you get a live link.

## Platform config in this repo

| File | Purpose |
| --- | --- |
| `cursor-app.json` | Requests managed Postgres (`DATABASE_URL` at runtime) |
| `migrations/001_schema.sql` | Schema applied on publish |
| `frontend/next.config.ts` | Same-origin `/api` rewrites when `API_REWRITE_TARGET` is set at build |
| `docker-compose.yml` | Local full stack (Postgres + API + UI) |

## Secrets (Apps dashboard — never commit values)

Typical runtime variables the deploy agent will ask for:

- `API_REWRITE_TARGET` — internal URL of the FastAPI service (set at build for Next rewrites)
- `CORS_ORIGINS` — public app URL (for direct API access during development)
- `SCHOLAR_REQUEST_DELAY` / `SCHOLAR_MAX_PAGES` — optional throttling for live Scholar import

Do **not** put real `DATABASE_URL` in the repository; Grok injects it when Postgres is enabled.

## After publish

- Republish once if the database connection fails after a platform update (known fixed issue, Dec 2026).
- Use **Export CSV** and **Import saved page** on the live URL to verify API + DB.