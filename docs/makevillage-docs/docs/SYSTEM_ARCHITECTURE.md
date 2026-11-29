# System Architecture

## 1. Shape
A **modular monolith**: one codebase for the backend, run as two processes (API and worker). No microservices, no Redis, no Kubernetes at launch.

```mermaid
flowchart LR
  B[Browser / PWA] -->|static| V[Vercel: web app]
  B -->|REST + Socket.IO| API[Render: API service]
  API --> DB[(Supabase Postgres + PostGIS)]
  W[Render: worker] --> DB
  B -->|signed upload / read| S[Supabase Storage: images]
  B -->|TUS upload / HLS| BS[Bunny Stream + CDN: video]
  API --> BS
  BS -->|webhook| API
  W --> BS
  W --> S
  W --> OM[Moderation API]
  W --> EM[Email provider]
  W --> PS[Browser push services]
  API --> MT[MapTiler geocoding]
  B --> MTT[MapTiler tiles]
```

## 2. Stack and changes to the proposal
| Area | Choice | Note |
|---|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS | as proposed |
| Client data | TanStack Query; React Router; React Hook Form + Zod | [REC] |
| Backend | Node.js LTS, Express 5, TypeScript | as proposed |
| ORM | Prisma **7.x pinned** | v8 is still a release candidate; see DATABASE_DESIGN |
| Geo | PostGIS | |
| Jobs | **pg-boss** (queue in Postgres) | [REC] avoids Redis |
| Real-time | Socket.IO + `@socket.io/postgres-adapter` / emitter | lets the worker emit and allows a second API instance |
| Images | Supabase Storage + `sharp` in worker | |
| **Video** | **Bunny Stream** | **change to proposal** [D-15] |
| Maps | MapLibre GL + MapTiler | [D-16] |
| Moderation | OpenAI `omni-moderation-latest` + human review | [D-17] |
| Email | Transactional provider (default Resend) | [D-18] |
| Bot challenge | Cloudflare Turnstile | [REC] |
| Errors | Sentry (web + api + worker) | [REC] |

## 3. Repository layout
```
makevillage/
  docs/                       this documentation
  apps/web/src/
    app/                      router, providers, layouts, guards
    components/ui/            design-system primitives
    features/{auth,profile,activities,discovery,participation,notifications,messaging,safety,moments,media,memories,admin}/
    lib/                      api client, socket, push, geolocation
    styles/tokens.css
    sw.ts
  apps/api/
    prisma/                   schema.prisma, migrations, seed
    src/
      server.ts  worker.ts
      config/                 validated env
      http/                   middleware, error handler
      modules/<same domains>/ routes → controller → service → repository, policy.ts, jobs.ts
      platform/               db, queue, outbox, storage, video, email, push, moderation, geocode, logger
    test/
  packages/shared/            zod schemas, enums, error codes
```
pnpm workspaces.

## 4. Backend layers and rules
`route` (validation, auth middleware) → `controller` (HTTP mapping) → `service` (rules, transactions) → `repository` (Prisma / raw SQL). **`policy.ts`** holds authorisation decisions as pure functions `can(viewer, action, resource)`. Modules call each other through services only. External providers sit behind interfaces (`VideoProvider`, `ImageStore`, `ModerationProvider`, `Mailer`, `Geocoder`) with fakes for tests.

## 5. Frontend architecture
Feature folders own pages, components, hooks and API calls. Server state in TanStack Query; little global state (session, theme). Route guards are UX only. Route-level code splitting; map, video player and admin are lazy-loaded. Optimistic updates only for likes, follows and chat send, with rollback.

## 6. Flows
**API communication:** REST with shared schemas; the client refreshes once on `401` using a single in-flight refresh, then retries.
**Real-time:** see API_SPECIFICATION. If the socket is down, chat polls every 15 s.
**Events:** service commits change + `outbox_events` row → worker drains → notifications, push, email, socket emits. Handlers are idempotent.

## 7. Background jobs
| Job | Trigger | Purpose |
|---|---|---|
| outbox.drain | every 2 s | dispatch events |
| activity.complete | every 5 min | BR-ACT-09 |
| activity.reminders | every 5 min | 2 h reminder |
| notify.nearby | on publish | fan-out with caps |
| push.send / email.send | queued | retries with backoff |
| media.processImage | on complete | validate, strip, variants, screen |
| media.videoProcess / video.reconcile | webhook + every 10 min | status, frames, screening; missed webhooks |
| moderation.rescreen | every 15 min | retry deferred text |
| conversation.lifecycle | hourly | read-only and purge |
| location.purge | daily | delete old exact locations |
| media.cleanup | hourly | orphans and deletions |
| accounts.expireOneTime / accounts.delete | daily | anonymise |
| export.build | queued | data export |

## 8. Media storage and processing
### Why not Supabase Storage for video
It stores and serves files; it does not transcode or produce adaptive streams. The free plan also caps uploads at 50 MB and 1 GB total. A vertical feed needs multiple bitrates, thumbnails and CDN delivery.

### Options compared (list prices checked 28 Nov 2026; re-check before committing)
| Option | Cost model | Assessment |
|---|---|---|
| Supabase + own ffmpeg | storage + egress + worker CPU | Most to build and operate |
| **Bunny Stream** | standard encoding free; storage from $0.01/GB; delivery by GB ($0.01 Europe/N. America, $0.06 Middle East & Africa on the Standard network; $0.005 Volume network); $1 monthly minimum | **Recommended**: lowest cost, direct upload, HLS, token protection |
| Cloudflare Stream | $5 per 1,000 minutes stored; $1 per 1,000 minutes delivered | Simple, predictable; costs more for short clips at low bitrate. Fallback choice |
| Mux and similar | per minute | Strong tooling; not evaluated in detail |

**Illustrative month** (assumptions, not a forecast: 1,000 stored 45-second videos ≈ 30 GB with renditions; 50,000 views averaging 30 s at 1.5 Mbps ≈ 280 GB): Bunny ≈ $0.30 storage + ≈ $3 (Europe) to $17 (Africa) delivery. Cloudflare ≈ $5 storage (750 min) + $25 delivery (25,000 min).

### Video pipeline
1. MEDIA-01: API creates a provider video and returns short-lived TUS upload credentials. The provider API key never reaches the browser.
2. Browser uploads directly (resumable).
3. MEDIA-02 and webhook → worker reads status from the provider.
4. Worker rejects out-of-range duration, extracts up to 20 frames with ffmpeg from a rendition, screens them and the caption; applies BR-SAFE-08.
5. `READY` → post `PUBLISHED`, or `HELD`.
Settings: renditions 240/360/480/720p; **MP4 fallback off; keep-original off**; CDN token authentication on. Playback with native HLS where supported, otherwise `hls.js`. Audio is not screened automatically (known gap; reports cover it).

### Image pipeline
Signed upload to a private `incoming` bucket → worker verifies magic bytes and pixel limit → `sharp` auto-orients, **drops all metadata**, writes WebP 320/720/1440 → screens (including child-safety detection, BR-SAFE-10) → moves to destination → deletes the original. Buckets: `incoming` (private), `media-private` (post media, signed URLs ≤1 h), `media-public` (avatars and activity covers only, random names).

### Delivery and access
The API checks visibility and then issues short-lived signed URLs. Consequence: after access is revoked, an already-issued URL can work for up to 1 hour. Account for this in privacy text; moderation removal also deletes or relocates the file to cut access immediately.

### Cost controls and growth
Limits in BR-MEDIA; preload only the next item; cap rendition at 720p; delete orphans; budget alerts; monitor delivered GB. `provider` + `provider_ref` columns and the `VideoProvider` interface allow migration without schema redesign.

## 9. Error handling and logging
Typed `AppError(code,status)`; one error middleware; no stack traces to clients; process-level handlers exit and restart. Structured JSON logs (pino) with `requestId`, route, status, duration, user ID. **Never log:** passwords, codes, tokens, cookies, coordinates, addresses, message bodies, signed URLs. Alerts: error-rate spike, failed jobs, queue age > 5 min, media failure rate, overdue moderation cases, spend thresholds.

## 10. Scaling path
1. Larger instances → 2. second API instance (adapter already in place; sticky sessions or websocket-only transport) → 3. read replica for feeds → 4. Redis for rate limits, queue and sockets if Postgres becomes the bottleneck → 5. precomputed feeds.

## 11. Deployment
See `DEPLOYMENT_GUIDE.md`.
