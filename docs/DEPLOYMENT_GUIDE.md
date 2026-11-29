# Deployment Guide

## Environments
| | Local | Staging | Production |
|---|---|---|---|
| Web | Vite dev server (proxy to API) | Vercel | Vercel |
| API + worker | node | Render | Render |
| Database | Docker `postgis/postgis` | Supabase project | separate Supabase project |
| Video | fake or dev library | Bunny library | separate library |
| Email | local catcher | provider test domain | verified domain |

## Plan requirements (checked 28 Nov 2026; confirm current pricing)
| Service | Needed for production | Why |
|---|---|---|
| Vercel | **Pro** | Hobby is restricted to non-commercial personal use |
| Render API | **paid instance** | free services spin down after 15 minutes, breaking sockets and webhooks |
| Render worker | **paid** (consider 2 GB for ffmpeg and sharp) | background workers have their own charge |
| Supabase | **Pro** (listed $25/month) | free projects pause when idle, 50 MB upload cap, no daily backups |
| Bunny | pay as you go | $1 monthly minimum |
| MapTiler | paid for commercial use | |
| Domain | required | same-site cookies (see AUTHENTICATION_AND_SECURITY) |

## Setup order
1. Register domain; DNS for `app.` and `api.` (and `staging.` equivalents on the same pattern).
2. Supabase: create project in a region near users **and near the Render region**; enable `postgis`, `pg_trgm`, `citext`; create schema `app` and a restricted app role; disable the Data API; create buckets (`incoming`, `media-private` private; `media-public` public) with size and MIME limits.
3. Connection: Render has no outbound IPv6 and Supabase direct connections are IPv6 by default, so use the **Supavisor session pooler (port 5432)** for runtime, migrations, pg-boss and Socket.IO's LISTEN/NOTIFY (or buy the IPv4 add-on). Do not use transaction mode (6543) for the worker. Set pool sizes: API 10, worker 5.
4. Bunny: library, renditions, MP4 fallback off, keep originals off, CDN token auth on, webhook URL, allowed referrers.
5. Email domain with SPF, DKIM, DMARC.
6. Generate VAPID keys once; changing them invalidates all subscriptions.
7. Render: web service (`node dist/server.js`, health `/api/v1/health`) and worker (`node dist/worker.js`); pre-deploy `prisma migrate deploy`.
8. Vercel: root `apps/web`, SPA rewrite, security headers, env vars.
9. Sentry, uptime monitor, budget alerts.

## Environment variables
**API/worker:** `NODE_ENV, PORT, APP_ORIGIN, API_ORIGIN, DATABASE_URL, DIRECT_URL, JWT_SECRET, CODE_PEPPER, IP_HASH_SALT, SUPABASE_URL, SUPABASE_SERVICE_KEY, BUNNY_LIBRARY_ID, BUNNY_API_KEY, BUNNY_CDN_HOST, BUNNY_TOKEN_KEY, BUNNY_WEBHOOK_SECRET, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT, EMAIL_API_KEY, EMAIL_FROM, MODERATION_API_KEY, MAPTILER_SERVER_KEY, TURNSTILE_SECRET, CHILD_SAFETY_PROVIDER, CHILD_SAFETY_API_KEY, UPLOADS_ENABLED, REGISTRATION_ENABLED, SENTRY_DSN, LOG_LEVEL`
**Web (public):** `VITE_API_URL, VITE_MAPTILER_KEY, VITE_TURNSTILE_SITE_KEY, VITE_SENTRY_DSN`
Never put a secret in a `VITE_` variable. The app refuses to start if a variable is missing or malformed.

## Releases
CI green → staging deploy → smoke and E2E → manual approval → production. Migrations are backward compatible (expand, deploy, contract). Rollback = redeploy previous build; never roll back a migration destructively.

## Backups and incidents
Daily backups (Pro); weekly restore rehearsal before launch, quarterly after. Storage objects are not covered by database backups: document that loss risk or add a copy job. Runbooks: secret rotation, session revocation for all users, disabling uploads (`UPLOADS_ENABLED` flag), disabling registration, urgent content takedown.

## Launch checklist
Legal pages published; moderator named and queue tested; child-safety detection configured and tested with the vendor's test material only, and its reporting procedure written; admin account created via script; seed categories; security headers verified; backup restore done; alerts firing to a real inbox; push and video verified on a real iPhone.
