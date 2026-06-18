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
- Header with org switcher
- Sidebar navigation
- Org context from subdomain (or `NEXT_PUBLIC_ORG_SLUG`)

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

Interactive features (API key CRUD, org creation, YAML editor) use TanStack Query with the same API client functions.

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
├── layout/       # header, sidebar, org-switcher
├── marketplace/  # app-card, trending-section
├── projects/     # code-browser, score-badges, argocd-status
├── admin/        # config-tabs, yaml-editor, platform-admin
└── settings/     # api-keys-manager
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

Org admins manage users (create, reset password, deactivate) at **Settings → Users**.

## Scoring Display

Projects show three score badges:
- **Pipeline** — CI/CD grade from GitHub Actions
- **Community** — derived from star votes
- **Composite** — `max(normalized pipeline, normalized community)`

## Future Considerations

- httpOnly cookies set by the API on login (stronger XSS resistance)
- Real-time deployment status via WebSocket/SSE
- Monaco editor replacing textarea YAML editor
- i18n for multi-language orgs
