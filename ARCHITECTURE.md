# Architecture

## Overview

GoodVibez Frontend is a Next.js 15 App Router application serving multi-tenant org UIs and a platform admin console.

```
┌─────────────────────────────────────────────────────────┐
│                     Browser / Agent                      │
└────────────────────────┬────────────────────────────────┘
                         │
         ┌───────────────┼───────────────┐
         │               │               │
   acme.goodvibez.app  admin.goodvibez.app  localhost:3000
         │               │               │
         └───────────────┼───────────────┘
                         │
              ┌──────────▼──────────┐
              │  Next.js Frontend   │
              │  (this repo)        │
              └──────────┬──────────┘
                         │ REST + cookies
              ┌──────────▼──────────┐
              │  goodvibez-backend  │
              │  FastAPI :8000      │
              └─────────────────────┘
```

## Route Groups

### `(org)` — Tenant UI

Wrapped by `app/(org)/layout.tsx` which provides:
- Header with org switcher (hidden when only one org), centered nav, theme/display preferences, profile menu
- Org context from subdomain (or `NEXT_PUBLIC_ORG_SLUG`)

**Navigation (header, lg+):** Dashboard, App Library, Org Tools, Leaderboard. Admins get a gear icon (`/admin`) in the header utility area. MCP Docs linked via book icon.

**Org Admin (`/admin`):** Full-bleed layout with left sidebar navigation (`config-tabs.tsx`) — General, Security, Scoring, Rules, Prompts, SSO, Integrations, Users. Rules tab (`rules-manager.tsx`) provides JSON editing (including `deployment.resources` for k8s CPU/memory/replica limits), version history with auto-generated change notes, JSON diff review vs active, and rollback.

### `(platform)` — Super Admin

Platform-level org provisioning at `/admin` (intended for `admin.goodvibez.app`).

### `auth` — Authentication

Login and OAuth callback pages. Redirects to backend SSO endpoints.

## Data Layer

### Server Components

Pages fetch data via `lib/api-client.ts` in Server Components. The API client:
1. Attempts `fetch()` against `NEXT_PUBLIC_API_URL`
2. Falls back to `lib/mock-data.ts` on network/API errors

### Client Components

Interactive features (API key CRUD, org rules versioning, org creation) use TanStack Query with the same API client functions.

Project detail tabs (Security, Grades, Code, Deployment) use client-side loaders (`components/projects/project-*-tab-loader.tsx`) that fetch on tab open via `api-client.client.ts`. Initial SSR loads only `getProject()`.

### Org Context

`lib/org-context.ts` extracts org slug from the `Host` header:
- `acme.goodvibez.app` → slug `acme`
- `admin.goodvibez.app` → platform admin mode
- `localhost` → `NEXT_PUBLIC_ORG_SLUG` (default `acme`)

All API requests include `X-Org-Slug` header.

## Component Structure

```
components/
├── ui/           # shadcn primitives (button, card, tabs, dialog, etc.)
├── layout/       # app-header, header-nav, org-switcher, user-profile-menu
├── app-library/  # app-library-view, library-section, library-search, library-app-card, vote-buttons
├── marketplace/  # app-card (shared card component)
├── projects/     # code-browser, score-badges, argocd-status, project-*-tab-loader
├── admin/        # config-tabs (sidebar layout), rules-manager, rules-json-diff, prompts-manager, platform-admin
├── docs/         # agent-workflow-guide, example-prompts-grid
├── leaderboard/  # contributors-list
└── settings/     # users-manager (Org Admin); api-keys-manager (profile menu)
```

## Styling

- Tailwind CSS with CSS variables for theming
- Brand accents: green `#22c55e`, blue `#3b82f6`
- Enterprise-clean layout: muted backgrounds, card-based content, responsive grid

## Auth Flow

1. Unauthenticated users (non-demo) are redirected to `/auth/login` by Next.js middleware
2. Login page loads `GET /auth/config` — shows email/password form and configured SSO providers
3. Password sign-in: `POST /auth/login` or `POST /auth/platform/login` → JWT stored in cookie
4. SSO: redirect to `{API_URL}/auth/login/{provider}?org_slug=...` → OAuth callback → `/?token=` → cookie
5. API requests send `Authorization: Bearer <jwt>` from cookie via `api-headers` helpers

Demo mode (`NEXT_PUBLIC_APP_ENV=demo`) skips middleware auth and enables mock API fallbacks.

Org admins manage users (create with email/first/last name, reset password, deactivate) at **Org Admin → Users**.

Personal profile (name, avatar) and API keys are in the **header profile menu** (avatar click). Display preferences (nav size, colored icons) are in the **theme dropdown**.

## Scoring Display

Projects show three score badges:
- **Pipeline** — CI/CD grade from GitHub Actions
- **Community** — derived from star votes
- **Composite** — `max(normalized pipeline, normalized community)`

## Future Considerations

- httpOnly cookies set by the API on login (stronger XSS resistance)
- Real-time deployment status via WebSocket/SSE
- i18n for multi-language orgs
