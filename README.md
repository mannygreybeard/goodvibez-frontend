# GoodVibez Frontend

Next.js 15 frontend for the GoodVibez citizen developer platform.

## Stack

- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS** + **shadcn/ui** components
- **TanStack Query** for client-side data fetching
- **Lucide React** icons

## Quick Start

**Prerequisites:** Node 20+

```bash
cd goodvibez-frontend
make install
cp .env.demo.local.example .env.local   # optional — defaults work for local demo
make run
```

Other targets: `make lint`, `make audit`, `make check`, `make clean`, `make build`. Run `make help` for the full list.

Open [http://localhost:3000](http://localhost:3000) — redirects to `/dashboard` with mock data.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_APP_ENV` | `demo` | `demo` enables mock API fallbacks; `development`/`staging`/`production` show real errors |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Backend API base URL |
| `NEXT_PUBLIC_ORG_SLUG` | `demo` | Org slug for local dev without subdomains |

Use `.env.demo.local.example` for demo mode or `.env.development.local.example` for QA-like local dev.

## Pages

| Route | Description |
|-------|-------------|
| `/auth/login` | Email/password sign-in + SSO when configured |
| `/dashboard` | User-owned apps, activity, quick actions |
| `/app-library` | Trending, latest, popular (5 each) + searchable full library (name, owner, tags, votes). SSR: `GET /api/projects/library` once, columns sorted client-side |
| `/projects/[id]` | Project detail — Overview SSR; Security/Grades/Code/Deployment lazy-loaded on tab open |
| `/org-tools` | Org-approved promoted apps (`GET /api/projects/org-tools`) |
| `/leaderboard` | Top contributors and top 5 apps (`GET /api/leaderboard/contributors`, `GET /api/projects/top-apps`) |
| `/admin` | Org admin config tabs (General, Prompts, Users, Integrations, …) |
| `/docs/mcp` | MCP agent workflow, tools, and copyable example prompts |
| `/platform-admin` | Platform super-admin org management (also served at `admin.goodvibez.app`) |

Legacy `/marketplace` redirects to `/app-library`.

## Multi-Tenancy

- Production: `{org}.goodvibez.app` subdomain resolves org context
- Platform admin: `admin.goodvibez.app`
- Local dev: uses `NEXT_PUBLIC_ORG_SLUG` env var

## Mock Data

When `NEXT_PUBLIC_APP_ENV=demo`, pages fall back to mock data in `lib/mock-data.ts` if the API is unavailable. Non-demo environments require a valid login session (cookie) and show real API errors.

## Docker

```bash
docker build -t goodvibez-frontend .
docker run -p 3000:3000 -e NEXT_PUBLIC_API_URL=http://host.docker.internal:8000 goodvibez-frontend
```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for production deployment details.
