# Implementation Tasks

Checklist for Antigravity. **Every task starts as NOT_STARTED.** Status values: `NOT_STARTED`, `IN_PROGRESS`, `BLOCKED`, `DONE`.

## Rules for every task (part of each task's acceptance criteria)
1. Read the referenced requirements (`R`), rules and endpoint contracts first. They are binding.
2. Do not start until all dependencies are `DONE`.
3. Validate input on the server with shared Zod schemas; enforce authorisation on the server.
4. Every data view handles loading, empty, error and success states, plus hover, focus and disabled for controls; verify mobile, tablet and desktop and both themes.
5. No mock-only features: UI tasks call the real API. Fakes are allowed only for external providers in tests and local development.
6. Commit tests with the code. Mark `DONE` only when tests and acceptance criteria pass.
7. Work through a task's **Steps** in order; each is a separate small change with its own test and commit.
8. If a document is ambiguous or contradictory, stop and ask. If a `[D-nn]` decision changes, update the documents first.

`—` means no change in that layer. Paths are relative to `apps/api/src`, `apps/web/src` or the repository root as the context shows.


## Milestone 0: Project setup and technical foundation

### MV-OPS-001: Initialise monorepo and tooling
- [ ] **Status:** NOT_STARTED
- **Description:** pnpm workspace with apps/web, apps/api, packages/shared; strict TypeScript, ESLint, Prettier, Vitest; copy docs/ into the repository root.
- **Requirements and rules:** NFR-06
- **Dependencies:** None
- **Frontend changes:** Vite React TypeScript skeleton rendering a placeholder route.
- **Backend changes:** Express TypeScript skeleton with server.ts and worker.ts entry points.
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** package.json, pnpm-workspace.yaml, tsconfig.base.json, apps/*
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Workspace and package layout
  - [ ] 2. Strict tsconfig, lint and format
  - [ ] 3. Test runner per package
  - [ ] 4. Documented commands
- **Acceptance criteria:** Fresh clone installs, lints, type-checks, tests and builds with one documented command each.
- **Tests:** One smoke unit test per package.

### MV-OPS-002: Local database and Prisma 7 baseline
- [ ] **Status:** NOT_STARTED
- **Description:** Docker Compose with PostgreSQL+PostGIS; pin prisma and @prisma/client to ^7; first migration creates extensions postgis, pg_trgm, citext and schema app.
- **Requirements and rules:** NFR-06, NFR-02
- **Dependencies:** MV-OPS-001
- **Frontend changes:** —
- **Backend changes:** Prisma client module and transaction helper.
- **Database changes:** Extensions and app schema.
- **API endpoints:** —
- **Files/modules:** docker-compose.yml, apps/api/prisma, platform/db
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Compose file with PostGIS
  - [ ] 2. Pin Prisma 7
  - [ ] 3. Extensions and schema migration
  - [ ] 4. Test reset script
- **Acceptance criteria:** Migrate runs from empty database; installed Prisma major is 7; test database can be reset automatically.
- **Tests:** Integration test selects PostGIS version.

### MV-OPS-003: Validated configuration and secrets handling
- [ ] **Status:** NOT_STARTED
- **Description:** Zod-validated environment for api, worker and web; .env.example; fail fast on missing values.
- **Requirements and rules:** NFR-01, BR-AUTH-02
- **Dependencies:** MV-OPS-001
- **Frontend changes:** Typed public env module.
- **Backend changes:** config module.
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** apps/api/src/config, apps/web/src/lib/env.ts, .env.example
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. API and worker schema
  - [ ] 2. Web public schema
  - [ ] 3. .env.example
  - [ ] 4. Startup failure test
- **Acceptance criteria:** Startup names the bad variable; no secret appears in the web bundle.
- **Tests:** Unit tests for config parsing.

### MV-OPS-004: Continuous integration
- [ ] **Status:** NOT_STARTED
- **Description:** Pipeline running lint, type check, tests against PostGIS service, build, dependency audit and secret scan.
- **Requirements and rules:** NFR-06, NFR-01
- **Dependencies:** MV-OPS-002
- **Frontend changes:** —
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** .github/workflows/ci.yml
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Lint and type job
  - [ ] 2. Test job with PostGIS service
  - [ ] 3. Build job
  - [ ] 4. Audit and secret scan
- **Acceptance criteria:** A failing test or detected secret blocks merge.
- **Tests:** Verify with a deliberately failing branch.

### MV-OPS-005: HTTP foundation, errors, logging and health
- [ ] **Status:** NOT_STARTED
- **Description:** Request ID, JSON limit, error envelope with typed AppError codes, pino logging with redaction and query-string stripping on location routes, security headers, CORS allow-list, trust proxy.
- **Requirements and rules:** NFR-01, NFR-07, BR-LOC-05
- **Dependencies:** MV-OPS-003, MV-OPS-002
- **Frontend changes:** —
- **Backend changes:** Middleware stack and GET health.
- **Database changes:** —
- **API endpoints:** EP-SYS-01
- **Files/modules:** apps/api/src/http, platform/logger, packages/shared/errors.ts
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Request ID and logger redaction
  - [ ] 2. AppError and error middleware
  - [ ] 3. Security headers and CORS
  - [ ] 4. Health route
- **Acceptance criteria:** Errors match the envelope; no stack trace in responses; redacted fields never logged; disallowed origin rejected; SR-10, SR-11, SR-12, SR-15 baseline met.
- **Tests:** Integration tests for envelope, headers, CORS, redaction.

### MV-OPS-006: Staging skeleton deployment
- [ ] **Status:** NOT_STARTED
- **Description:** Deploy placeholder web, API and worker to staging on same-site custom subdomains using the session pooler.
- **Requirements and rules:** NFR-05
- **Dependencies:** MV-OPS-004, MV-OPS-005
- **Frontend changes:** Vercel project and SPA rewrite.
- **Backend changes:** Render web and worker services.
- **Database changes:** Staging Supabase project, restricted role, Data API disabled.
- **API endpoints:** EP-SYS-01
- **Files/modules:** render.yaml, vercel.json
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Staging database and role
  - [ ] 2. Render services
  - [ ] 3. Vercel project and domains
  - [ ] 4. Smoke script
- **Acceptance criteria:** Health endpoint reachable from the staging web origin with credentials; migrations run on deploy.
- **Tests:** Post-deploy smoke script.

## Milestone 1: Frontend foundation and design system

### MV-UI-001: Design tokens and theming
- [ ] **Status:** NOT_STARTED
- **Description:** CSS variables for both approved themes plus derived accessibility tokens; Tailwind mapping; system/dark/light switch without flash; lint rule against raw hex in components.
- **Requirements and rules:** FR-UI-04
- **Dependencies:** MV-OPS-001
- **Frontend changes:** tokens.css, Tailwind config, theme provider.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** apps/web/src/styles, app/theme
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. CSS variables for both themes
  - [ ] 2. Tailwind mapping
  - [ ] 3. No-flash theme switch
  - [ ] 4. Contrast test and raw-hex lint
- **Acceptance criteria:** Values equal UI_UX_REQUIREMENTS section 1; no brown or cream palette anywhere; preference persists.
- **Tests:** Unit test for theme resolution; automated contrast test of token pairs.

### MV-UI-002: Typography and layout foundations
- [ ] **Status:** NOT_STARTED
- **Description:** Self-hosted Fraunces and Plus Jakarta Sans, type scale, spacing, radius, motion and reduced-motion tokens.
- **Requirements and rules:** FR-UI-04
- **Dependencies:** MV-UI-001
- **Frontend changes:** Font loading and base styles.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** apps/web/public/fonts, styles/base.css
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Self-hosted fonts
  - [ ] 2. Type scale
  - [ ] 3. Spacing, radius and motion tokens
  - [ ] 4. Reduced-motion check
- **Acceptance criteria:** No external font request; headings and body use the correct families.
- **Tests:** Visual check at 360, 820 and 1440 px.

### MV-UI-003: Core accessible primitives
- [ ] **Status:** NOT_STARTED
- **Description:** Button, icon button, input, textarea, select, checkbox, switch, chip, avatar, tabs with hover, focus, disabled and busy states.
- **Requirements and rules:** FR-UI-03, NFR-03
- **Dependencies:** MV-UI-002
- **Frontend changes:** components/ui.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** apps/web/src/components/ui
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Buttons
  - [ ] 2. Form fields with errors
  - [ ] 3. Chips, avatars and tabs
  - [ ] 4. Keyboard and state tests
- **Acceptance criteria:** Keyboard operable; 44 px targets; coral buttons use on-accent text; disabled reason can be described.
- **Tests:** Component and axe tests.

### MV-UI-004: Overlays and feedback components
- [ ] **Status:** NOT_STARTED
- **Description:** Dialog, bottom sheet, drawer, menu, toast with undo, skeleton, empty state, error state, offline banner.
- **Requirements and rules:** FR-UI-03, NFR-03
- **Dependencies:** MV-UI-003
- **Frontend changes:** components/ui.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** components/ui
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Dialog and sheet focus handling
  - [ ] 2. Menu and drawer
  - [ ] 3. Toast and live region
  - [ ] 4. Skeleton, empty, error and offline
- **Acceptance criteria:** Focus trapped and returned; toasts announced; every state variant documented in a component gallery route available only in development.
- **Tests:** Component and axe tests.

### MV-UI-005: Responsive application shell and navigation
- [ ] **Status:** NOT_STARTED
- **Description:** Bottom bar, tablet rail, desktop rail, top-bar messages and notifications, routes for all destinations, lazy loading, 404 and error boundary.
- **Requirements and rules:** FR-UI-01, FR-UI-02
- **Dependencies:** MV-UI-004
- **Frontend changes:** Router and layouts.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** apps/web/src/app
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Route table and lazy loading
  - [ ] 2. Mobile bottom bar
  - [ ] 3. Tablet and desktop rails
  - [ ] 4. 404 and error boundary
- **Acceptance criteria:** Matches the navigation table at the three breakpoints; safe-area insets respected.
- **Tests:** Playwright viewport tests.

### MV-UI-006: API client and server-state layer
- [ ] **Status:** NOT_STARTED
- **Description:** Fetch client with credentials, CSRF header, error mapping, single-flight refresh, TanStack Query setup, shared Zod types.
- **Requirements and rules:** NFR-06, FR-AUTH-03
- **Dependencies:** MV-OPS-005, MV-UI-005
- **Frontend changes:** lib/api.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-AUTH-16
- **Files/modules:** apps/web/src/lib/api, packages/shared
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Fetch wrapper and error mapping
  - [ ] 2. CSRF token fetch and retry
  - [ ] 3. Single-flight refresh
  - [ ] 4. Query client setup
- **Acceptance criteria:** Errors surface as typed codes; concurrent 401s trigger one refresh.
- **Tests:** Unit tests with mocked network (client only).

## Milestone 2: Backend foundation, database and authentication

### MV-AUTH-001: Identity data models
- [ ] **Status:** NOT_STARTED
- **Description:** users, profiles, user_settings, sessions, auth_codes, security_events with constraints and indexes.
- **Requirements and rules:** BR-AUTH-03, BR-PROF-01
- **Dependencies:** MV-OPS-002
- **Frontend changes:** —
- **Backend changes:** —
- **Database changes:** Tables and enums per DATABASE_DESIGN.
- **API endpoints:** —
- **Files/modules:** schema.prisma, migrations
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Users and profiles migration
  - [ ] 2. Settings migration
  - [ ] 3. Sessions and auth_codes with pending fields
  - [ ] 4. Security_events and constraint tests
- **Acceptance criteria:** Email and username uniqueness is case-insensitive; migration applies cleanly.
- **Tests:** Constraint integration tests.

### MV-AUTH-002: Queue, worker and outbox
- [ ] **Status:** NOT_STARTED
- **Description:** pg-boss setup, outbox_events table, dispatcher with retries and idempotent handlers.
- **Requirements and rules:** NFR-07, NFR-06
- **Dependencies:** MV-OPS-005, MV-OPS-002
- **Frontend changes:** —
- **Backend changes:** platform/queue and outbox; worker bootstrap and graceful shutdown.
- **Database changes:** outbox_events; pgboss schema.
- **API endpoints:** —
- **Files/modules:** platform/queue, platform/outbox, worker.ts
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. pg-boss bootstrap
  - [ ] 2. Outbox table
  - [ ] 3. Dispatcher with retry
  - [ ] 4. Idempotency test
- **Acceptance criteria:** An event committed with a transaction is delivered once effectively; rolled-back transactions emit nothing.
- **Tests:** Integration tests including handler failure and retry.

### MV-AUTH-003: Email delivery adapter and templates
- [ ] **Status:** NOT_STARTED
- **Description:** Mailer interface, provider implementation, local fake, templates for code, reset and existing-account notices; queued sending.
- **Requirements and rules:** BR-AUTH-02, BR-NOTIF-04
- **Dependencies:** MV-AUTH-002
- **Frontend changes:** —
- **Backend changes:** platform/email.
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** platform/email
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Mailer interface and fake
  - [ ] 2. Provider adapter
  - [ ] 3. Code, reset and account-exists templates
  - [ ] 4. Queued send with retry
- **Acceptance criteria:** Codes are never logged; failures retry with backoff.
- **Tests:** Fake-mailer assertions.

### MV-AUTH-004: Rate limiting and bot challenge
- [ ] **Status:** NOT_STARTED
- **Description:** Postgres-backed limiter with named policies and Turnstile verification middleware.
- **Requirements and rules:** FR-SAFE-04, NFR-01
- **Dependencies:** MV-OPS-005
- **Frontend changes:** Turnstile widget component.
- **Backend changes:** Middleware and limits table from AUTHENTICATION_AND_SECURITY section 5.
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** http/rateLimit.ts, platform/challenge
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Limiter store
  - [ ] 2. Named policies
  - [ ] 3. Turnstile middleware
  - [ ] 4. Limit tests behind a proxy
- **Acceptance criteria:** Limits return 429 with Retry-After; keyed on true client IP.
- **Tests:** Integration tests for limits and challenge failure.

### MV-AUTH-005: Session service and cookies
- [ ] **Status:** NOT_STARTED
- **Description:** Argon2id, access JWT, hashed rotating refresh tokens, reuse detection, token version, CSRF cookie and header check, authenticate and optional-auth middleware.
- **Requirements and rules:** FR-AUTH-03, NFR-01, SR-18
- **Dependencies:** MV-AUTH-001
- **Frontend changes:** —
- **Backend changes:** modules/auth session service and middleware.
- **Database changes:** —
- **API endpoints:** EP-AUTH-16
- **Files/modules:** modules/auth, http/csrf.ts
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Password hashing
  - [ ] 2. Token issue and cookies
  - [ ] 3. Rotation and reuse detection
  - [ ] 4. CSRF endpoint and check
  - [ ] 5. Authenticate middleware
- **Acceptance criteria:** Cookie flags as specified; reused token revokes family; SR-16 hooks available for staff.
- **Tests:** Session security suite.

### MV-AUTH-006: Register, one-time start and verification
- [ ] **Status:** NOT_STARTED
- **Description:** Registration and one-time endpoints with age check, disposable-domain list, emailed code and verification; no account enumeration.
- **Requirements and rules:** FR-AUTH-02, FR-AUTH-05, FR-AUTH-06, BR-AUTH-01, BR-AUTH-02, BR-AUTH-03, BR-AUTH-07, BR-AUTH-09, BR-AUTH-10, SR-17, SR-18
- **Dependencies:** MV-AUTH-003, MV-AUTH-004, MV-AUTH-005
- **Frontend changes:** —
- **Backend changes:** Services and validators.
- **Database changes:** —
- **API endpoints:** EP-AUTH-01, EP-AUTH-02, EP-AUTH-03, EP-AUTH-09
- **Files/modules:** modules/auth, packages/shared/auth.ts
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Registration with age gate
  - [ ] 2. One-time start
  - [ ] 3. mv_pending binding
  - [ ] 4. Verify endpoint
  - [ ] 5. Resend
  - [ ] 6. Member-email no-code behaviour and attack tests
- **Acceptance criteria:** Under-18 creates no account; code limits enforced; identical responses for new and existing email. A member or staff email never receives a sign-in code; a code fails without its matching pending cookie.
- **Tests:** Integration tests for success and every error code.

### MV-AUTH-007: Login, logout, refresh and session management
- [ ] **Status:** NOT_STARTED
- **Description:** Login (staff continue to a code step), logout, refresh rotation, session list and revoke, signed-in password change, and re-authentication code for one-time deletion.
- **Requirements and rules:** FR-AUTH-03, BR-AUTH-03, BR-AUTH-11
- **Dependencies:** MV-AUTH-006
- **Frontend changes:** —
- **Backend changes:** Services and routes.
- **Database changes:** —
- **API endpoints:** EP-AUTH-04, EP-AUTH-05, EP-AUTH-06, EP-AUTH-11, EP-AUTH-12, EP-AUTH-17, EP-AUTH-18
- **Files/modules:** modules/auth
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Login with delay
  - [ ] 2. Logout
  - [ ] 3. Refresh
  - [ ] 4. Session list and revoke
  - [ ] 5. Password change
  - [ ] 6. Re-authentication code
- **Acceptance criteria:** Revoked session cannot refresh; generic credential error.
- **Tests:** Integration tests.

### MV-AUTH-008: Password reset
- [ ] **Status:** NOT_STARTED
- **Description:** Request and complete reset with single-use token; revoke all sessions.
- **Requirements and rules:** FR-AUTH-04, BR-AUTH-07
- **Dependencies:** MV-AUTH-007
- **Frontend changes:** —
- **Backend changes:** Services and email.
- **Database changes:** —
- **API endpoints:** EP-AUTH-07, EP-AUTH-08
- **Files/modules:** modules/auth
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Reset request
  - [ ] 2. Single-use token
  - [ ] 3. Password update and session revocation
- **Acceptance criteria:** Token expires in 30 minutes and works once.
- **Tests:** Integration tests.

### MV-AUTH-009: Authorisation policy framework
- [ ] **Status:** NOT_STARTED
- **Description:** Pure policy functions, account-type and status guards, route-policy inventory test.
- **Requirements and rules:** NFR-01, BR-AUTH-04, BR-AUTH-05
- **Dependencies:** MV-AUTH-005
- **Frontend changes:** —
- **Backend changes:** policy helpers.
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** http/authorize.ts, modules/*/policy.ts
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Policy functions
  - [ ] 2. Account type and status guards
  - [ ] 3. Restricted session for suspended and banned
  - [ ] 4. Route inventory test
- **Acceptance criteria:** A route without declared policy fails CI; unverified and one-time restrictions enforced centrally.
- **Tests:** Unit tests for the permission matrix; route sweep.

### MV-AUTH-010: Authentication interface
- [ ] **Status:** NOT_STARTED
- **Description:** Auth sheet with Create account, Just this once, Log in; code entry; forgot and reset screens; return to intended action; route guards; session bootstrap.
- **Requirements and rules:** FR-AUTH-01, FR-AUTH-02, FR-AUTH-03, FR-AUTH-04, FR-AUTH-05
- **Dependencies:** MV-AUTH-008, MV-AUTH-009, MV-UI-006
- **Frontend changes:** features/auth with React Hook Form and shared schemas; loading, error and success states.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-AUTH-01, EP-AUTH-02, EP-AUTH-03, EP-AUTH-04, EP-AUTH-07, EP-AUTH-08
- **Files/modules:** apps/web/src/features/auth
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Auth sheet
  - [ ] 2. Register and one-time forms
  - [ ] 3. Code entry
  - [ ] 4. Login, forgot and reset
  - [ ] 5. Return to intent
  - [ ] 6. Route guards
- **Acceptance criteria:** UF-02 and UF-03 steps 1 work on mobile and desktop; 18+ and one-time data statement shown; guest can still browse.
- **Tests:** Component tests; Playwright register and login.

## Milestone 3: Profiles, preferences and blocking

### MV-PROF-001: Basic image upload for avatars and covers
- [ ] **Status:** NOT_STARTED
- **Description:** media_assets table, ImageStore adapter, signed upload, completion, worker processing that verifies type, strips all metadata and creates WebP variants, status and delete.
- **Requirements and rules:** FR-MEDIA-01, BR-MEDIA-01, BR-MEDIA-03, BR-MEDIA-05
- **Dependencies:** MV-AUTH-002, MV-AUTH-009
- **Frontend changes:** —
- **Backend changes:** modules/media and platform/storage.
- **Database changes:** media_assets.
- **API endpoints:** EP-MEDIA-01, EP-MEDIA-02, EP-MEDIA-03, EP-MEDIA-04
- **Files/modules:** modules/media, platform/storage
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Media_assets migration
  - [ ] 2. Signed upload endpoint
  - [ ] 3. Completion check
  - [ ] 4. Processing worker
  - [ ] 5. Status and delete
- **Acceptance criteria:** GPS EXIF absent from every variant; original deleted; SR-08 enforced; spoofed type rejected.
- **Tests:** Integration with fixtures including GPS, oversized and fake files.

### MV-PROF-002: Image upload component
- [ ] **Status:** NOT_STARTED
- **Description:** Reusable picker with preview, progress, retry, processing and failure states.
- **Requirements and rules:** FR-PROF-01, FR-UI-03
- **Dependencies:** MV-PROF-001, MV-AUTH-010
- **Frontend changes:** components for upload.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-MEDIA-01, EP-MEDIA-02, EP-MEDIA-03
- **Files/modules:** features/media
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Picker and client checks
  - [ ] 2. Progress
  - [ ] 3. Processing and failure states
  - [ ] 4. Retry and remove
- **Acceptance criteria:** Works with camera and library on mobile.
- **Tests:** Component tests.

### MV-PROF-003: Own profile API
- [ ] **Status:** NOT_STARTED
- **Description:** Me and profile update with username, bio and optional gender with visibility.
- **Requirements and rules:** FR-PROF-01, FR-ACT-06, BR-PROF-01, BR-PROF-02, BR-PROF-05
- **Dependencies:** MV-PROF-001
- **Frontend changes:** —
- **Backend changes:** modules/profile.
- **Database changes:** —
- **API endpoints:** EP-PROF-01, EP-PROF-02
- **Files/modules:** modules/profile
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. GET me
  - [ ] 2. Profile update validation
  - [ ] 3. Username uniqueness
  - [ ] 4. Gender visibility tests
- **Acceptance criteria:** Gender is optional and private by default; date of birth never serialised for others.
- **Tests:** Integration and serializer tests.

### MV-ACT-001: Category model and seed
- [ ] **Status:** NOT_STARTED
- **Description:** categories table with slug normalisation and seeded list from FEATURE_SPECIFICATIONS F3; list endpoint.
- **Requirements and rules:** FR-ACT-02, BR-ACT-10
- **Dependencies:** MV-AUTH-001
- **Frontend changes:** —
- **Backend changes:** modules/activities categories.
- **Database changes:** categories.
- **API endpoints:** EP-CAT-01
- **Files/modules:** modules/activities, prisma/seed
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Categories migration and slugs
  - [ ] 2. Seed
  - [ ] 3. List endpoint
- **Acceptance criteria:** Seed is idempotent; pending categories visible only to creator.
- **Tests:** Integration tests.

### MV-PROF-004: Settings and home area API
- [ ] **Status:** NOT_STARTED
- **Description:** Settings read and update, category subscriptions table, snapped home area (snapping utility lives in shared location module).
- **Requirements and rules:** FR-PROF-03, FR-PROF-04, FR-PROF-05, BR-LOC-02, BR-LOC-05, BR-LOC-06
- **Dependencies:** MV-PROF-003, MV-ACT-001
- **Frontend changes:** —
- **Backend changes:** settings service.
- **Database changes:** category_subscriptions; GiST on home_point.
- **API endpoints:** EP-PROF-05, EP-PROF-06, EP-PROF-07
- **Files/modules:** modules/profile, modules/location
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Settings read
  - [ ] 2. Settings update validation
  - [ ] 3. Category subscriptions
  - [ ] 4. Snapping utility
  - [ ] 5. Home area endpoint
- **Acceptance criteria:** Only snapped coordinates stored; null removes them; one-time limited.
- **Tests:** Unit tests for snapping; integration tests.

### MV-PROF-005: Blocking data and enforcement primitive
- [ ] **Status:** NOT_STARTED
- **Description:** blocks table, block/unblock/list endpoints and a single reusable block filter used by all later queries.
- **Requirements and rules:** FR-SAFE-01, BR-SAFE-01
- **Dependencies:** MV-AUTH-009
- **Frontend changes:** —
- **Backend changes:** modules/safety.
- **Database changes:** blocks.
- **API endpoints:** EP-SAFE-02, EP-SAFE-03, EP-SAFE-04
- **Files/modules:** modules/safety
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Blocks migration
  - [ ] 2. Block and unblock
  - [ ] 3. List
  - [ ] 4. Shared filter and its tests
- **Acceptance criteria:** Idempotent; self-block rejected; SR-09 helper exported.
- **Tests:** Integration tests.

### MV-PROF-006: Public profile API
- [ ] **Status:** NOT_STARTED
- **Description:** Public profile by username with completed count and visibility of shared fields.
- **Requirements and rules:** FR-PROF-01, FR-PROF-02, BR-PROF-02, BR-PROF-05
- **Dependencies:** MV-PROF-003, MV-PROF-005
- **Frontend changes:** —
- **Backend changes:** serializer and query.
- **Database changes:** —
- **API endpoints:** EP-PROF-03
- **Files/modules:** modules/profile
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Public serializer
  - [ ] 2. Block and ban hiding
  - [ ] 3. Privacy tests
- **Acceptance criteria:** Blocked and banned profiles return 404; no follower counts. completedCount and upcomingHosted return empty values until MV-JOIN-006 fills them.
- **Tests:** Integration tests per viewer.

### MV-PROF-007: Profile, preferences and blocked-list screens
- [ ] **Status:** NOT_STARTED
- **Description:** Own and public profile pages, edit form, settings sections for appearance, location, privacy, sessions and blocked users.
- **Requirements and rules:** FR-PROF-01, FR-PROF-03, FR-PROF-05, FR-SAFE-01
- **Dependencies:** MV-PROF-002, MV-PROF-004, MV-PROF-006, MV-UI-005
- **Frontend changes:** features/profile with all UI states.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-PROF-01, EP-PROF-02, EP-PROF-03, EP-PROF-05, EP-PROF-06, EP-PROF-07, EP-AUTH-11, EP-AUTH-12, EP-SAFE-02, EP-SAFE-03, EP-SAFE-04, EP-AUTH-17
- **Files/modules:** features/profile
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Own profile and edit
  - [ ] 2. Public profile
  - [ ] 3. Settings sections
  - [ ] 4. Sessions
  - [ ] 5. Password change
  - [ ] 6. Blocked list
- **Acceptance criteria:** UF-17 (except export and deletion) works; gender field clearly optional.
- **Tests:** Component tests; Playwright edit profile and block.

### MV-PROF-008: Onboarding and one-time upgrade
- [ ] **Status:** NOT_STARTED
- **Description:** Skippable onboarding for area and interests; upgrade endpoint and screen.
- **Requirements and rules:** FR-AUTH-07, FR-PROF-03, BR-AUTH-06
- **Dependencies:** MV-PROF-007
- **Frontend changes:** onboarding and upgrade screens.
- **Backend changes:** upgrade service.
- **Database changes:** —
- **API endpoints:** EP-AUTH-10
- **Files/modules:** features/auth, modules/auth
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Onboarding steps with skip
  - [ ] 2. Upgrade endpoint
  - [ ] 3. Upgrade screen
- **Acceptance criteria:** Upgrade keeps the same user ID, so later participations carry over; onboarding never requests permissions without a tap.
- **Tests:** Integration and E2E.

## Milestone 4: Activity creation and management

### MV-ACT-002: Activity and private-location models
- [ ] **Status:** NOT_STARTED
- **Description:** activities and activity_private_locations with CHECK constraints, generated search vector and all indexes.
- **Requirements and rules:** FR-ACT-01, BR-ACT-04, BR-ACT-05, BR-LOC-01, BR-JOIN-03
- **Dependencies:** MV-ACT-001
- **Frontend changes:** —
- **Backend changes:** —
- **Database changes:** Two tables; hand-written SQL for geography and GiST.
- **API endpoints:** —
- **Files/modules:** schema.prisma, migrations, activity.repository.ts, privateLocation.repository.ts
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Activities migration
  - [ ] 2. Private location migration
  - [ ] 3. Checks and indexes
  - [ ] 4. Constraint tests
- **Acceptance criteria:** Constraints reject invalid counts; private table readable only through its repository.
- **Tests:** Constraint tests; migration from empty database.

### MV-ACT-003: Text screening adapter
- [ ] **Status:** NOT_STARTED
- **Description:** ModerationProvider interface, provider and fake; decision allow/hold/reject; deferred rescreen job. Also apply screening to display names, usernames, bios, avatars and covers built in M3.
- **Requirements and rules:** FR-SAFE-05, BR-SAFE-08, BR-SAFE-09
- **Dependencies:** MV-AUTH-002, MV-PROF-001, MV-PROF-003
- **Frontend changes:** —
- **Backend changes:** platform/moderation.
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** platform/moderation
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Provider interface and fake
  - [ ] 2. Provider adapter
  - [ ] 3. Allow, hold, reject mapping
  - [ ] 4. Retrofit screening of names, bios, avatars and covers
  - [ ] 5. Rescreen job
- **Acceptance criteria:** Outage behaviour follows BR-SAFE-08.
- **Tests:** Unit tests with fake.

### MV-ACT-004: Geocoding proxy
- [ ] **Status:** NOT_STARTED
- **Description:** Search and reverse endpoints through a Geocoder adapter with limits.
- **Requirements and rules:** FR-DISC-04, BR-LOC-05
- **Dependencies:** MV-AUTH-004
- **Frontend changes:** —
- **Backend changes:** platform/geocode.
- **Database changes:** —
- **API endpoints:** EP-LOC-01, EP-LOC-02
- **Files/modules:** platform/geocode, modules/location
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Geocoder interface and fake
  - [ ] 2. Search route
  - [ ] 3. Reverse route
  - [ ] 4. Limits and no query logging
- **Acceptance criteria:** Provider key server-side; queries not logged; SR-14.
- **Tests:** Integration with fake provider.

### MV-ACT-005: Create activity service
- [ ] **Status:** NOT_STARTED
- **Description:** Validation of all fields and time rules, custom category, public point derivation, label check, host gender and preference, host quotas, screening, idempotency, outbox event.
- **Requirements and rules:** FR-ACT-01, FR-ACT-02, FR-ACT-03, FR-ACT-06, BR-ACT-01, BR-ACT-02, BR-ACT-03, BR-ACT-04, BR-ACT-10, BR-ACT-12, BR-LOC-02, BR-LOC-04, BR-PROF-03, BR-PROF-04
- **Dependencies:** MV-ACT-002, MV-ACT-003, MV-PROF-004, MV-PROF-001
- **Frontend changes:** —
- **Backend changes:** service, validators; idempotency_keys.
- **Database changes:** idempotency_keys.
- **API endpoints:** EP-ACT-01
- **Files/modules:** modules/activities, packages/shared/activity.ts
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Request schema and time rules
  - [ ] 2. Capacity and quota rules
  - [ ] 3. Public point and label check
  - [ ] 4. Custom category
  - [ ] 5. Transaction, screening and idempotency
  - [ ] 6. Outbox event
- **Acceptance criteria:** Client-supplied public point is rejected; each rule has an error path; one-time users refused.
- **Tests:** Integration tests per rule; snapping property test.

### MV-ACT-006: Activity detail and exact-location access
- [ ] **Status:** NOT_STARTED
- **Description:** Public serializer with derived state, and private-location endpoint with window rules and audit for staff.
- **Requirements and rules:** FR-DISC-05, FR-MSG-02, BR-LOC-01, BR-LOC-03, BR-ACT-05, BR-JOIN-09
- **Dependencies:** MV-ACT-005, MV-PROF-005
- **Frontend changes:** —
- **Backend changes:** serializer, policy.
- **Database changes:** —
- **API endpoints:** EP-ACT-03, EP-ACT-06
- **Files/modules:** modules/activities
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Public serializer and derived state
  - [ ] 2. Viewer block
  - [ ] 3. Private-location policy and window
  - [ ] 4. Audit
  - [ ] 5. Leak tests
- **Acceptance criteria:** SR-01 and SR-02 hold. Participant branch is covered with seeded participation fixtures once MV-JOIN-001 exists.
- **Tests:** Location leak tests for detail; policy unit tests.

### MV-ACT-007: Edit and cancel
- [ ] **Status:** NOT_STARTED
- **Description:** Host edit with optimistic version and material-change detection; cancel with side effects and events; late-join and pause flags.
- **Requirements and rules:** FR-ACT-04, BR-ACT-06, BR-ACT-07, BR-ACT-08, BR-ACT-11
- **Dependencies:** MV-ACT-006
- **Frontend changes:** —
- **Backend changes:** services using activity row lock.
- **Database changes:** —
- **API endpoints:** EP-ACT-04, EP-ACT-05
- **Files/modules:** modules/activities
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Edit with version
  - [ ] 2. Material-change detection
  - [ ] 3. Capacity floor
  - [ ] 4. Pause and late join
  - [ ] 5. Cancel side effects
- **Acceptance criteria:** Cannot reduce below accepted; cancel revokes location; events emitted with reason. Expiry of pending requests is added by MV-JOIN-005.
- **Tests:** Integration tests including version conflict.

### MV-ACT-008: Activity lifecycle jobs
- [ ] **Status:** NOT_STARTED
- **Description:** Completion job and purge of old exact locations.
- **Requirements and rules:** BR-ACT-09, BR-LOC-01
- **Dependencies:** MV-ACT-007
- **Frontend changes:** —
- **Backend changes:** activities/jobs.
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** modules/activities/jobs.ts
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Completion job
  - [ ] 2. Location purge job
  - [ ] 3. Clock-controlled tests
- **Acceptance criteria:** Idempotent; boundaries correct across time zones. Expiry of pending requests is added by MV-JOIN-005.
- **Tests:** Controlled-clock tests.

### MV-ACT-009: Location picker and area preview component
- [ ] **Status:** NOT_STARTED
- **Description:** Lazy MapLibre map to place the exact pin, search places, edit area label and preview the 800 m circle.
- **Requirements and rules:** FR-ACT-01, FR-DISC-04, FR-DISC-06, BR-LOC-02, BR-LOC-04
- **Dependencies:** MV-ACT-004, MV-UI-004
- **Frontend changes:** map components; keyboard alternative via search.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-LOC-01, EP-LOC-02
- **Files/modules:** features/discovery/map, lib/geolocation.ts
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Lazy map
  - [ ] 2. Pin placement
  - [ ] 3. Place search
  - [ ] 4. Area label
  - [ ] 5. 800 m preview and list fallback
- **Acceptance criteria:** Geolocation only on tap, one-shot; home-address warning shown.
- **Tests:** Component tests with fake geolocation.

### MV-ACT-010: Creation stepper
- [ ] **Status:** NOT_STARTED
- **Description:** Multi-step form with local draft, new category, optional gender fields, requirements, cover image, review and publish.
- **Requirements and rules:** FR-ACT-01, FR-ACT-03, FR-ACT-05, FR-ACT-06
- **Dependencies:** MV-ACT-005, MV-ACT-009, MV-PROF-002
- **Frontend changes:** features/activities/create with preview and all states.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-ACT-01, EP-CAT-01
- **Files/modules:** features/activities
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Step shell and local draft
  - [ ] 2. What and When
  - [ ] 3. Where
  - [ ] 4. Who
  - [ ] 5. Photo
  - [ ] 6. Review, publish and error return
- **Acceptance criteria:** UF-04 completes on a 360 px screen; server errors focus the right field; double tap creates one activity.
- **Tests:** Component tests; Playwright create.

### MV-ACT-011: Activity detail, edit and cancel screens
- [ ] **Status:** NOT_STARTED
- **Description:** Detail page with area map and state-aware action area; edit form and cancel confirmation for host.
- **Requirements and rules:** FR-ACT-04, FR-DISC-03, FR-UI-03
- **Dependencies:** MV-ACT-007, MV-ACT-010
- **Frontend changes:** features/activities.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-ACT-03, EP-ACT-04, EP-ACT-05, EP-ACT-06
- **Files/modules:** features/activities
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Detail layout
  - [ ] 2. State-aware action area
  - [ ] 3. Meeting-point area
  - [ ] 4. Edit form
  - [ ] 5. Cancel dialog
  - [ ] 6. Share entry
- **Acceptance criteria:** No pin on public map; cancelled and ended states rendered.
- **Tests:** Component and E2E tests.

## Milestone 5: Location-based discovery

### MV-DISC-001: Discovery query API
- [ ] **Status:** NOT_STARTED
- **Description:** Radius, bbox, category, date, time-of-day, spots, preference filters; three sorts; keyset pagination; block filter.
- **Requirements and rules:** FR-DISC-01, FR-DISC-02, FR-DISC-03, FR-DISC-05, BR-LOC-03, BR-LOC-06, BR-ACT-11
- **Dependencies:** MV-ACT-008
- **Frontend changes:** —
- **Backend changes:** discovery repository (raw SQL).
- **Database changes:** Verify index use.
- **API endpoints:** EP-DISC-01
- **Files/modules:** modules/discovery
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Radius and bbox filter
  - [ ] 2. Category, date and time filters
  - [ ] 3. Spots and preference filters
  - [ ] 4. Three sorts with cursors
  - [ ] 5. Block filter
  - [ ] 6. Query plan check
- **Acceptance criteria:** Distances use public point; results stable across pages; SR-03, SR-09.
- **Tests:** Geographic fixture tests; EXPLAIN shows GiST index.

### MV-DISC-002: Text search API
- [ ] **Status:** NOT_STARTED
- **Description:** Full-text and trigram search combined with discovery filters.
- **Requirements and rules:** FR-DISC-01
- **Dependencies:** MV-DISC-001
- **Frontend changes:** —
- **Backend changes:** search query.
- **Database changes:** —
- **API endpoints:** EP-ACT-07
- **Files/modules:** modules/discovery
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Search vector and trigram query
  - [ ] 2. Combine with filters
  - [ ] 3. Relevance tests
- **Acceptance criteria:** Finds by partial title and category name; no private text indexed.
- **Tests:** Integration tests.

### MV-DISC-003: Location chooser and radius control
- [ ] **Status:** NOT_STARTED
- **Description:** Use-my-location or pick a place, radius slider, remembered locally.
- **Requirements and rules:** FR-DISC-04, FR-DISC-06
- **Dependencies:** MV-ACT-009
- **Frontend changes:** discovery location state.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-LOC-01
- **Files/modules:** features/discovery
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Geolocation permission flow
  - [ ] 2. Manual picker
  - [ ] 3. Radius control
  - [ ] 4. Local persistence
- **Acceptance criteria:** Denial handled without re-prompt; no watchPosition.
- **Tests:** Component tests.

### MV-DISC-004: Discovery feed and activity cards
- [ ] **Status:** NOT_STARTED
- **Description:** Landing hero for guests, Happening-soon rail, varied cards, infinite scroll, fallback art.
- **Requirements and rules:** FR-AUTH-01, FR-DISC-01, FR-DISC-03, FR-UI-02, FR-UI-04
- **Dependencies:** MV-DISC-001, MV-DISC-003, MV-ACT-011
- **Frontend changes:** features/discovery.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-DISC-01
- **Files/modules:** features/discovery
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Guest hero
  - [ ] 2. Happening-soon rail
  - [ ] 3. Card variants
  - [ ] 4. Infinite scroll
  - [ ] 5. Loading, empty and error
- **Acceptance criteria:** Guest can browse; loading, empty and error states per UI document.
- **Tests:** Component and viewport tests.

### MV-DISC-005: Filters and search interface
- [ ] **Status:** NOT_STARTED
- **Description:** Filter sheet/bar, search box, URL-synchronised state.
- **Requirements and rules:** FR-DISC-02
- **Dependencies:** MV-DISC-002, MV-DISC-004
- **Frontend changes:** filters.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-ACT-07, EP-DISC-01
- **Files/modules:** features/discovery
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Filter sheet and bar
  - [ ] 2. Search box
  - [ ] 3. URL state
  - [ ] 4. Reset
- **Acceptance criteria:** Filters survive reload and back; coordinates not placed in the page URL.
- **Tests:** Component and E2E tests.

### MV-DISC-006: Map view
- [ ] **Status:** NOT_STARTED
- **Description:** Clustered approximate circles with accessible list equivalent.
- **Requirements and rules:** FR-DISC-03, FR-DISC-05
- **Dependencies:** MV-DISC-004
- **Frontend changes:** map view.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-DISC-01
- **Files/modules:** features/discovery/map
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Map and clusters
  - [ ] 2. Approximate circles
  - [ ] 3. Selection sync
  - [ ] 4. List equivalent
- **Acceptance criteria:** Lazy loaded; no exact pins; keyboard users can use list.
- **Tests:** Component tests.

### MV-DISC-007: Share page for activities
- [ ] **Status:** NOT_STARTED
- **Description:** Open Graph HTML for public activity links and Web Share button.
- **Requirements and rules:** FR-DISC-03
- **Dependencies:** MV-ACT-006, MV-ACT-011
- **Frontend changes:** share button.
- **Backend changes:** share route.
- **Database changes:** —
- **API endpoints:** EP-SYS-02
- **Files/modules:** modules/share
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Share HTML route
  - [ ] 2. Escaping and metadata
  - [ ] 3. Web Share and copy button
- **Acceptance criteria:** Preview contains public fields only.
- **Tests:** Leak test.

## Milestone 6: Join requests and participant management

### MV-JOIN-001: Participation models
- [ ] **Status:** NOT_STARTED
- **Description:** participations and participation_events with unique constraint and indexes.
- **Requirements and rules:** FR-JOIN-05, BR-JOIN-01
- **Dependencies:** MV-ACT-002
- **Frontend changes:** —
- **Backend changes:** —
- **Database changes:** Two tables.
- **API endpoints:** —
- **Files/modules:** schema.prisma
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Participations migration
  - [ ] 2. Events migration
  - [ ] 3. Unique and index tests
- **Acceptance criteria:** Duplicate (activity,user) impossible.
- **Tests:** Constraint test.

### MV-JOIN-002: State machine
- [ ] **Status:** NOT_STARTED
- **Description:** Pure transition function covering all rows of BR-JOIN-02.
- **Requirements and rules:** FR-JOIN-05, BR-JOIN-02
- **Dependencies:** MV-JOIN-001
- **Frontend changes:** —
- **Backend changes:** participation/state.ts.
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** modules/participation
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Transition function
  - [ ] 2. Table-driven tests for every pair
- **Acceptance criteria:** Every illegal transition returns INVALID_STATE.
- **Tests:** Exhaustive table test.

### MV-JOIN-003: Request and withdraw
- [ ] **Status:** NOT_STARTED
- **Description:** Services with limits, join close, capacity, block checks, quotas, note.
- **Requirements and rules:** FR-JOIN-01, FR-SAFE-03, BR-JOIN-04, BR-JOIN-05, BR-JOIN-06, BR-AUTH-04, BR-ACT-06, BR-JOIN-10
- **Dependencies:** MV-JOIN-002, MV-PROF-005, MV-AUTH-004
- **Frontend changes:** —
- **Backend changes:** services.
- **Database changes:** —
- **API endpoints:** EP-JOIN-01, EP-JOIN-02
- **Files/modules:** modules/participation
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Request with lock and capacity
  - [ ] 2. Quotas and re-request limit
  - [ ] 3. Block check
  - [ ] 4. Withdraw
  - [ ] 5. Duplicate race test
- **Acceptance criteria:** Parallel duplicates give one row; one-time cap of 2 enforced.
- **Tests:** Integration and concurrency tests.

### MV-JOIN-004: Accept and reject transactions
- [ ] **Status:** NOT_STARTED
- **Description:** Locked accept transaction and reject; events and outbox.
- **Requirements and rules:** FR-JOIN-02, FR-JOIN-04, BR-JOIN-03
- **Dependencies:** MV-JOIN-003
- **Frontend changes:** —
- **Backend changes:** services.
- **Database changes:** —
- **API endpoints:** EP-JOIN-04, EP-JOIN-05
- **Files/modules:** modules/participation
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Locked accept
  - [ ] 2. Reject
  - [ ] 3. Events and outbox
  - [ ] 4. Parallel overbooking test
- **Acceptance criteria:** SR-04; never exceeds capacity; lock order activity then participation.
- **Tests:** Overbooking suite.

### MV-JOIN-005: Remove, leave and cross-effects
- [ ] **Status:** NOT_STARTED
- **Description:** Remove and leave; block applies removal/leave/expiry; cancel and completion expire pending.
- **Requirements and rules:** FR-JOIN-03, BR-JOIN-07, BR-SAFE-02, BR-ACT-08, BR-ACT-09
- **Dependencies:** MV-JOIN-004
- **Frontend changes:** —
- **Backend changes:** services and event handlers.
- **Database changes:** —
- **API endpoints:** EP-JOIN-06, EP-JOIN-07
- **Files/modules:** modules/participation, modules/safety
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Remove
  - [ ] 2. Leave
  - [ ] 3. Block effects
  - [ ] 4. Cancel and completion expiry
- **Acceptance criteria:** Counter correct after any sequence; location access revoked immediately.
- **Tests:** Concurrency and location-access tests.

### MV-JOIN-006: Participation read APIs
- [ ] **Status:** NOT_STARTED
- **Description:** Host request list, participant list, My Activities, host manage view; fill completedCount and upcomingHosted on public profiles.
- **Requirements and rules:** FR-PROF-02, FR-JOIN-02, BR-JOIN-08, BR-JOIN-09
- **Dependencies:** MV-JOIN-005
- **Frontend changes:** —
- **Backend changes:** queries and serializers.
- **Database changes:** —
- **API endpoints:** EP-JOIN-03, EP-JOIN-08, EP-JOIN-09, EP-ACT-02
- **Files/modules:** modules/participation, modules/activities
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Host request list
  - [ ] 2. Participant list
  - [ ] 3. My Activities query
  - [ ] 4. Manage view
  - [ ] 5. Public profile counts
- **Acceptance criteria:** Only permitted fields; ID swapping fails.
- **Tests:** Authorisation tests; full location leak suite across participation statuses.

### MV-JOIN-007: Join button, request sheet and meeting point
- [ ] **Status:** NOT_STARTED
- **Description:** State-aware action, note, withdraw, leave, meeting-point block and safety tips on first acceptance.
- **Requirements and rules:** FR-JOIN-01, FR-JOIN-03, FR-DISC-05, FR-SAFE-03
- **Dependencies:** MV-JOIN-006, MV-ACT-011, MV-AUTH-010
- **Frontend changes:** features/participation.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-JOIN-01, EP-JOIN-02, EP-JOIN-07, EP-ACT-06
- **Files/modules:** features/participation
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Button state mapping
  - [ ] 2. Request sheet
  - [ ] 3. Withdraw and leave
  - [ ] 4. Meeting-point block
  - [ ] 5. Safety tips
- **Acceptance criteria:** All states in F5; guest returns to request after auth; exact location not persisted in browser storage.
- **Tests:** Component and E2E tests.

### MV-JOIN-008: Host management screen
- [ ] **Status:** NOT_STARTED
- **Description:** Request cards, accept/reject, capacity meter, remove, pause.
- **Requirements and rules:** FR-JOIN-02, FR-JOIN-03, FR-ACT-04
- **Dependencies:** MV-JOIN-006
- **Frontend changes:** features/participation/manage.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-ACT-02, EP-JOIN-03, EP-JOIN-04, EP-JOIN-05, EP-JOIN-06, EP-ACT-04
- **Files/modules:** features/participation
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Request cards
  - [ ] 2. Accept and reject with conflict handling
  - [ ] 3. Capacity meter
  - [ ] 4. Remove
  - [ ] 5. Pause
- **Acceptance criteria:** Full conflict shows message and refreshes; destructive actions confirmed.
- **Tests:** Component tests; E2E E2 up to location visible.

### MV-JOIN-009: My Activities screen
- [ ] **Status:** NOT_STARTED
- **Description:** Upcoming, Requests and Past tabs.
- **Requirements and rules:** FR-PROF-02, FR-UI-01
- **Dependencies:** MV-JOIN-006, MV-UI-005
- **Frontend changes:** features/participation/mine.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-JOIN-08
- **Files/modules:** features/participation
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Upcoming tab
  - [ ] 2. Requests tab
  - [ ] 3. Past tab
  - [ ] 4. Empty states
- **Acceptance criteria:** Correct grouping and empty states.
- **Tests:** Component tests.

## Milestone 7: Notifications

### MV-NOTIF-001: Notification models and preference resolver
- [ ] **Status:** NOT_STARTED
- **Description:** notifications, push_subscriptions, nearby_deliveries tables; function deciding channels per type from F6 and preferences.
- **Requirements and rules:** FR-PROF-04, FR-NOTIF-06, BR-NOTIF-03, BR-NOTIF-06, BR-AUTH-05
- **Dependencies:** MV-AUTH-002, MV-PROF-004
- **Frontend changes:** —
- **Backend changes:** modules/notifications.
- **Database changes:** Three tables and partial indexes.
- **API endpoints:** —
- **Files/modules:** modules/notifications
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Three migrations
  - [ ] 2. Preference resolver
  - [ ] 3. One-time exclusion tests
- **Acceptance criteria:** One-time accounts resolve to transactional in-app and essential email only.
- **Tests:** Table-driven unit tests.

### MV-NOTIF-002: Socket.IO gateway
- [ ] **Status:** NOT_STARTED
- **Description:** Cookie-authenticated gateway, Origin check, server-assigned rooms, Postgres adapter and worker emitter, disconnect on revocation.
- **Requirements and rules:** FR-NOTIF-01, NFR-01
- **Dependencies:** MV-AUTH-005, MV-OPS-006
- **Frontend changes:** lib/socket with reconnect and refetch.
- **Backend changes:** http/socket.
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** apps/api/src/http/socket.ts, lib/socket.ts
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Authenticated handshake
  - [ ] 2. Room assignment
  - [ ] 3. Postgres adapter and emitter
  - [ ] 4. Revocation disconnect
- **Acceptance criteria:** Unauthenticated refused; clients cannot join rooms; expired session disconnected.
- **Tests:** Socket integration tests.

### MV-NOTIF-003: Event handlers for participation and activity changes
- [ ] **Status:** NOT_STARTED
- **Description:** Create grouped in-app notifications and essential emails from outbox events; reminder job.
- **Requirements and rules:** FR-NOTIF-03, BR-NOTIF-03, BR-NOTIF-04, BR-ACT-07, BR-ACT-08
- **Dependencies:** MV-NOTIF-001, MV-NOTIF-002, MV-JOIN-005
- **Frontend changes:** —
- **Backend changes:** handlers, templates, activity.reminders job.
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** modules/notifications
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Participation handlers
  - [ ] 2. Activity change handlers
  - [ ] 3. Grouping
  - [ ] 4. Essential emails
  - [ ] 5. Reminder job
- **Acceptance criteria:** Every activity row in F6 is produced once; no exact location in content.
- **Tests:** Integration tests per event; leak test.

### MV-NOTIF-004: Notification API and centre
- [ ] **Status:** NOT_STARTED
- **Description:** List, mark read, live badge, deep links, grouped screen.
- **Requirements and rules:** FR-NOTIF-01
- **Dependencies:** MV-NOTIF-003
- **Frontend changes:** features/notifications with all states.
- **Backend changes:** routes.
- **Database changes:** —
- **API endpoints:** EP-NOTIF-01, EP-NOTIF-02
- **Files/modules:** features/notifications, modules/notifications
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. List and mark-read endpoints
  - [ ] 2. Badge
  - [ ] 3. Centre screen
  - [ ] 4. Deep links
- **Acceptance criteria:** Unread count consistent across devices after refetch; deep link rechecks access.
- **Tests:** Integration and component tests.

### MV-NOTIF-005: PWA manifest and service worker
- [ ] **Status:** NOT_STARTED
- **Description:** Manifest, icons, service worker for push, click handling and app-shell cache only.
- **Requirements and rules:** FR-NOTIF-05, NFR-08
- **Dependencies:** MV-UI-005
- **Frontend changes:** sw.ts, manifest.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** apps/web/public, src/sw.ts
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Manifest and icons
  - [ ] 2. Service worker
  - [ ] 3. Push and click handlers
  - [ ] 4. Cache exclusions
- **Acceptance criteria:** Installable; API and private media never cached.
- **Tests:** Manual install on Android and iOS; cache assertion.

### MV-NOTIF-006: Web Push backend
- [ ] **Status:** NOT_STARTED
- **Description:** VAPID key endpoint, subscribe/unsubscribe, sender job with pruning and quiet hours.
- **Requirements and rules:** FR-NOTIF-05, BR-NOTIF-05
- **Dependencies:** MV-NOTIF-001, MV-NOTIF-003
- **Frontend changes:** —
- **Backend changes:** platform/push.
- **Database changes:** —
- **API endpoints:** EP-NOTIF-03, EP-NOTIF-05, EP-NOTIF-06
- **Files/modules:** platform/push
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Public key and subscribe
  - [ ] 2. Unsubscribe
  - [ ] 3. Sender
  - [ ] 4. Pruning
  - [ ] 5. Quiet hours
- **Acceptance criteria:** 410 removes subscription; logout removes it; payload rules met; endpoint allow-list.
- **Tests:** Fake push service tests.

### MV-NOTIF-007: Push opt-in and notification settings interface
- [ ] **Status:** NOT_STARTED
- **Description:** Explanation card, iOS install guidance, denied state, per-group toggles, nearby categories, radius, quiet hours.
- **Requirements and rules:** FR-PROF-04, FR-NOTIF-02, FR-NOTIF-05
- **Dependencies:** MV-NOTIF-005, MV-NOTIF-006, MV-PROF-007
- **Frontend changes:** features/notifications/settings.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-PROF-06, EP-PROF-07, EP-NOTIF-03, EP-NOTIF-05, EP-NOTIF-06
- **Files/modules:** features/notifications
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Opt-in card
  - [ ] 2. iOS install guide
  - [ ] 3. Denied state
  - [ ] 4. Group toggles
  - [ ] 5. Nearby settings
- **Acceptance criteria:** Browser prompt only after tap; never shown to guests or one-time users.
- **Tests:** Component tests; manual iPhone test.

### MV-NOTIF-008: Nearby activity fan-out
- [ ] **Status:** NOT_STARTED
- **Description:** Job with matching, caps, batching and dedupe.
- **Requirements and rules:** FR-NOTIF-02, BR-NOTIF-01, BR-NOTIF-02, BR-SAFE-01
- **Dependencies:** MV-NOTIF-006, MV-DISC-001
- **Frontend changes:** —
- **Backend changes:** notify.nearby job.
- **Database changes:** Uses nearby_deliveries.
- **API endpoints:** —
- **Files/modules:** modules/notifications/nearby.ts
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Matching query
  - [ ] 2. Dedupe table and daily cap
  - [ ] 3. Batching
  - [ ] 4. Exclusion tests
- **Acceptance criteria:** Respects opt-in, radius, category, cap of 5, blocks, full and cancelled.
- **Tests:** Geographic and cap tests.

## Milestone 8: Activity communication

### MV-MSG-001: Conversation and message models
- [ ] **Status:** NOT_STARTED
- **Description:** conversations, conversation_members, messages; create on first acceptance.
- **Requirements and rules:** FR-MSG-01, BR-MSG-01
- **Dependencies:** MV-JOIN-004
- **Frontend changes:** —
- **Backend changes:** participation event hook.
- **Database changes:** Three tables with unique constraints.
- **API endpoints:** —
- **Files/modules:** modules/messaging
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Three migrations
  - [ ] 2. Create on first acceptance
  - [ ] 3. Sequence constraint test
- **Acceptance criteria:** One conversation per activity.
- **Tests:** Integration tests.

### MV-MSG-002: Messaging API
- [ ] **Status:** NOT_STARTED
- **Description:** List, history, send with clientId and sequence, read, mute, delete own; screening and limits.
- **Requirements and rules:** FR-MSG-01, FR-MSG-02, BR-MSG-02, BR-MSG-03, BR-MSG-05, BR-MSG-06
- **Dependencies:** MV-MSG-001, MV-ACT-003, MV-PROF-005
- **Frontend changes:** —
- **Backend changes:** routes and policy.
- **Database changes:** —
- **API endpoints:** EP-MSG-01, EP-MSG-02, EP-MSG-03, EP-MSG-04, EP-MSG-05, EP-NOTIF-04
- **Files/modules:** modules/messaging
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Conversation list
  - [ ] 2. History paging
  - [ ] 3. Idempotent send
  - [ ] 4. Read and mute
  - [ ] 5. Delete own
  - [ ] 6. Membership tests
- **Acceptance criteria:** Membership derived from participation; retries do not duplicate; removed users get 403.
- **Tests:** Authorisation and concurrency tests.

### MV-MSG-003: Real-time delivery and message notifications
- [ ] **Status:** NOT_STARTED
- **Description:** Emit to authorised members, system lines, collapsed push honouring mute.
- **Requirements and rules:** FR-MSG-01, FR-NOTIF-03, BR-NOTIF-05
- **Dependencies:** MV-MSG-002, MV-NOTIF-006
- **Frontend changes:** —
- **Backend changes:** handlers.
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** modules/messaging, http/socket.ts
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Socket delivery with membership check
  - [ ] 2. System lines
  - [ ] 3. Collapsed push
  - [ ] 4. Mute
- **Acceptance criteria:** SR-05; removal stops delivery immediately.
- **Tests:** Multi-client socket tests.

### MV-MSG-004: Conversation lifecycle job
- [ ] **Status:** NOT_STARTED
- **Description:** Read-only and purge timings for completed and cancelled activities with report holds.
- **Requirements and rules:** FR-MSG-03, BR-MSG-04
- **Dependencies:** MV-MSG-002
- **Frontend changes:** —
- **Backend changes:** job.
- **Database changes:** read_only_at, purge_at.
- **API endpoints:** —
- **Files/modules:** modules/messaging/jobs.ts
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Read-only transition
  - [ ] 2. Purge
  - [ ] 3. Report hold
- **Acceptance criteria:** Timings exact; held messages retained (hold flag consumed by MV-SAFE-002).
- **Tests:** Controlled-clock tests.

### MV-MSG-005: Chat interface
- [ ] **Status:** NOT_STARTED
- **Description:** Conversation list, thread, composer, unread, retry, read-only banner, polling fallback.
- **Requirements and rules:** FR-MSG-01, FR-UI-01, FR-UI-03
- **Dependencies:** MV-MSG-003, MV-MSG-004
- **Frontend changes:** features/messaging.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-MSG-01, EP-MSG-02, EP-MSG-03, EP-MSG-04, EP-MSG-05, EP-NOTIF-04
- **Files/modules:** features/messaging
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. List
  - [ ] 2. Thread and paging
  - [ ] 3. Composer with retry
  - [ ] 4. Unread
  - [ ] 5. Read-only banner
  - [ ] 6. Polling fallback
- **Acceptance criteria:** UF-11 works; new messages announced to screen readers.
- **Tests:** Component tests; two-browser E2E.

## Milestone 9: Safety, moderation and privacy

### MV-SAFE-001: Report, case and action models
- [ ] **Status:** NOT_STARTED
- **Description:** reports, moderation_cases, moderation_actions.
- **Requirements and rules:** FR-SAFE-02, FR-SAFE-05, BR-SAFE-03
- **Dependencies:** MV-JOIN-001
- **Frontend changes:** —
- **Backend changes:** —
- **Database changes:** Three tables with partial uniques; actions append-only.
- **API endpoints:** —
- **Files/modules:** schema.prisma
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Three migrations
  - [ ] 2. Partial unique indexes
- **Acceptance criteria:** One open report per reporter and target.
- **Tests:** Constraint tests.

### MV-SAFE-002: Report API with evidence and triage
- [ ] **Status:** NOT_STARTED
- **Description:** Report endpoint with visibility check, snapshot, priority, due time, auto-hold threshold, retention hold.
- **Requirements and rules:** FR-SAFE-02, BR-SAFE-03, BR-SAFE-04, BR-SAFE-07, BR-MSG-04
- **Dependencies:** MV-SAFE-001, MV-MSG-004
- **Frontend changes:** —
- **Backend changes:** modules/safety with a target registry so later content types plug in.
- **Database changes:** —
- **API endpoints:** EP-SAFE-01
- **Files/modules:** modules/safety
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Target visibility check
  - [ ] 2. Evidence snapshot
  - [ ] 3. Priority and due time
  - [ ] 4. Auto-hold
  - [ ] 5. Retention hold
- **Acceptance criteria:** User, activity, message, category targets work; reporter hidden.
- **Tests:** Integration tests.

### MV-SAFE-003: Report and block interface
- [ ] **Status:** NOT_STARTED
- **Description:** Overflow menus, report sheet, block confirmation, safety information page.
- **Requirements and rules:** FR-SAFE-01, FR-SAFE-02
- **Dependencies:** MV-SAFE-002, MV-MSG-005
- **Frontend changes:** features/safety.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-SAFE-01, EP-SAFE-02
- **Files/modules:** features/safety
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Overflow menus
  - [ ] 2. Report sheet
  - [ ] 3. Block confirmation
  - [ ] 4. Safety page
- **Acceptance criteria:** Available on profile, activity and message; consequences explained.
- **Tests:** Component and E2E tests.

### MV-MOD-001: Staff roles and second factor
- [ ] **Status:** NOT_STARTED
- **Description:** Role guard, emailed-code second step for staff, admin creation script, audit of private reads.
- **Requirements and rules:** FR-SAFE-05, NFR-01
- **Dependencies:** MV-AUTH-009, MV-AUTH-007
- **Frontend changes:** —
- **Backend changes:** guards and script.
- **Database changes:** —
- **API endpoints:** EP-AUTH-04, EP-AUTH-03
- **Files/modules:** modules/moderation, scripts/create-admin.ts
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Role guard
  - [ ] 2. Staff code step
  - [ ] 3. Admin creation script
  - [ ] 4. Private-read audit
- **Acceptance criteria:** SR-16; non-staff get 403.
- **Tests:** Authorisation tests.

### MV-MOD-002: Moderation actions service and API
- [ ] **Status:** NOT_STARTED
- **Description:** Case queue, detail, actions, enforcement of suspension and ban, affected-user notices.
- **Requirements and rules:** FR-SAFE-05, BR-SAFE-05, BR-SAFE-06, BR-SAFE-11
- **Dependencies:** MV-MOD-001, MV-SAFE-002, MV-NOTIF-003, MV-ACT-007, MV-JOIN-005
- **Frontend changes:** —
- **Backend changes:** modules/moderation.
- **Database changes:** —
- **API endpoints:** EP-ADM-01, EP-ADM-02, EP-ADM-03, EP-ADM-05
- **Files/modules:** modules/moderation
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Queue and detail
  - [ ] 2. Dismiss and restore
  - [ ] 3. Content and activity removal
  - [ ] 4. Warn, suspend and ban
  - [ ] 5. Notices and appeal record
- **Acceptance criteria:** Every action audited with reason; ban revokes sessions and cancels hosted activities.
- **Tests:** Integration tests per action.

### MV-MOD-003: Category approval
- [ ] **Status:** NOT_STARTED
- **Description:** Approve, reject, rename or merge pending categories.
- **Requirements and rules:** FR-ACT-02, BR-ACT-10
- **Dependencies:** MV-MOD-001
- **Frontend changes:** —
- **Backend changes:** service.
- **Database changes:** —
- **API endpoints:** EP-ADM-04
- **Files/modules:** modules/moderation
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Approve and reject
  - [ ] 2. Rename
  - [ ] 3. Merge with reassignment
- **Acceptance criteria:** Merge moves activities and subscriptions.
- **Tests:** Integration tests.

### MV-MOD-004: Moderator console
- [ ] **Status:** NOT_STARTED
- **Description:** Queue, case view, actions, categories, audit at /admin, lazy loaded.
- **Requirements and rules:** FR-SAFE-05
- **Dependencies:** MV-MOD-002, MV-MOD-003
- **Frontend changes:** features/admin.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-ADM-01, EP-ADM-02, EP-ADM-03, EP-ADM-04, EP-ADM-05
- **Files/modules:** features/admin
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Queue
  - [ ] 2. Case view
  - [ ] 3. Action forms
  - [ ] 4. Categories
  - [ ] 5. Audit view
- **Acceptance criteria:** Overdue cases highlighted.
- **Tests:** E2E report to removal.

### MV-SAFE-004: Abuse controls and rescreening
- [ ] **Status:** NOT_STARTED
- **Description:** New-account limits, ban-evasion hash check, rescreen job, case creation from automated holds.
- **Requirements and rules:** FR-SAFE-04, BR-SAFE-08
- **Dependencies:** MV-SAFE-001, MV-ACT-003, MV-AUTH-004
- **Frontend changes:** —
- **Backend changes:** safety services.
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** modules/safety
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. New-account limits
  - [ ] 2. Ban-evasion check
  - [ ] 3. Rescreen cases
  - [ ] 4. Automated case creation
- **Acceptance criteria:** Held content hidden from others until cleared.
- **Tests:** Integration tests.

### MV-PRIV-001: Account deletion and one-time expiry
- [ ] **Status:** NOT_STARTED
- **Description:** Deletion request with reauthentication and grace, anonymisation pipeline, one-time expiry job, settings screen. Later modules register their own deletion steps.
- **Requirements and rules:** FR-AUTH-07, BR-AUTH-06, BR-AUTH-08
- **Dependencies:** MV-SAFE-001, MV-MSG-004, MV-NOTIF-001, MV-ACT-007, MV-JOIN-005
- **Frontend changes:** delete account flow.
- **Backend changes:** accounts jobs.
- **Database changes:** —
- **API endpoints:** EP-AUTH-14, EP-AUTH-18
- **Files/modules:** modules/privacy
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Deletion request and re-authentication
  - [ ] 2. Grace and cancel
  - [ ] 3. Anonymisation steps
  - [ ] 4. One-time expiry
  - [ ] 5. Settings screen
- **Acceptance criteria:** Effects match DATABASE_DESIGN section 7; login during grace cancels.
- **Tests:** Integration with controlled clock.

### MV-PRIV-002: Data export
- [ ] **Status:** NOT_STARTED
- **Description:** Export job producing a JSON archive with expiring link; settings screen.
- **Requirements and rules:** FR-AUTH-07, NFR-02
- **Dependencies:** MV-PRIV-001
- **Frontend changes:** export control.
- **Backend changes:** export.build job.
- **Database changes:** data_exports.
- **API endpoints:** EP-AUTH-13, EP-AUTH-15
- **Files/modules:** modules/privacy
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Export job
  - [ ] 2. Archive contents with no third-party private data
  - [ ] 3. Expiring link
  - [ ] 4. Screen
- **Acceptance criteria:** Contains only the requester's data; no other users' private fields.
- **Tests:** Content and leak tests.

## Milestone 10: Moments foundation and social profiles

### MV-MOM-001: Moments data models
- [ ] **Status:** NOT_STARTED
- **Description:** posts, memories, comments, likes, follows, post_tags, mentions; link media_assets to posts.
- **Requirements and rules:** FR-MOM-02, FR-MOM-13, BR-MEM-01
- **Dependencies:** MV-JOIN-001, MV-PROF-001
- **Frontend changes:** —
- **Backend changes:** —
- **Database changes:** Tables, keys, indexes per DATABASE_DESIGN.
- **API endpoints:** —
- **Files/modules:** schema.prisma
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Posts and memories migration
  - [ ] 2. Comments and likes
  - [ ] 3. Follows, tags and mentions
  - [ ] 4. Media link
- **Acceptance criteria:** activity_id nullable with context enum; duplicate like and follow impossible.
- **Tests:** Constraint tests.

### MV-MOM-002: Visibility engine
- [ ] **Status:** NOT_STARTED
- **Description:** Single policy function and matching SQL fragment for effective visibility.
- **Requirements and rules:** FR-MOM-09, FR-MOM-12, BR-MOM-04, BR-MOM-06, BR-MOM-08, BR-MOM-09, BR-MOM-16
- **Dependencies:** MV-MOM-001, MV-PROF-005
- **Frontend changes:** —
- **Backend changes:** modules/moments/visibility.ts.
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** modules/moments
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Policy function
  - [ ] 2. SQL fragment
  - [ ] 3. Cancellation, time and cap rules
  - [ ] 4. Full matrix test
- **Acceptance criteria:** Function and SQL agree for every matrix combination; SR-06.
- **Tests:** Generated visibility matrix.

### MV-MOM-003: Follow system API
- [ ] **Status:** NOT_STARTED
- **Description:** Follow, unfollow, requests, remove follower, own lists.
- **Requirements and rules:** FR-MOM-04, BR-MOM-12, BR-SAFE-01
- **Dependencies:** MV-MOM-001, MV-PROF-005
- **Frontend changes:** —
- **Backend changes:** modules/social.
- **Database changes:** —
- **API endpoints:** EP-SOC-01, EP-SOC-02, EP-SOC-03, EP-SOC-04, EP-SOC-05, EP-SOC-06
- **Files/modules:** modules/social
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Follow and unfollow
  - [ ] 2. Requests
  - [ ] 3. Remove follower
  - [ ] 4. Own lists
- **Acceptance criteria:** Approval default on; blocking removes follows; counts private.
- **Tests:** Integration and parallel tests.

### MV-MOM-004: Social profile and follow interface
- [ ] **Status:** NOT_STARTED
- **Description:** Profile mosaic, follow button states, requests, own connections.
- **Requirements and rules:** FR-MOM-04, FR-MOM-08
- **Dependencies:** MV-MOM-003, MV-PROF-007
- **Frontend changes:** features/profile.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-PROF-03, EP-SOC-01, EP-SOC-02, EP-SOC-03, EP-SOC-04, EP-SOC-05, EP-SOC-06
- **Files/modules:** features/profile
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Mosaic profile
  - [ ] 2. Follow button states
  - [ ] 3. Requests screen
  - [ ] 4. Connections
- **Acceptance criteria:** No public follower numbers.
- **Tests:** Component tests.

### MV-MOM-005: Moments privacy settings
- [ ] **Status:** NOT_STARTED
- **Description:** Default visibility, tag and mention policy controls.
- **Requirements and rules:** FR-MOM-10, FR-PROF-05, BR-MOM-03, BR-MOM-13, BR-MOM-14
- **Dependencies:** MV-MOM-001, MV-PROF-007
- **Frontend changes:** settings section.
- **Backend changes:** extend settings validation.
- **Database changes:** —
- **API endpoints:** EP-PROF-06
- **Files/modules:** features/profile, modules/profile
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Default visibility
  - [ ] 2. Tag toggle
  - [ ] 3. Mention policy
- **Acceptance criteria:** Defaults are participants, tags on, follower approval on.
- **Tests:** Integration tests.

## Milestone 11: Photo and video publishing and interaction

### MV-MEDIA-001: Post photo pipeline
- [ ] **Status:** NOT_STARTED
- **Description:** Extend media processing to post images in the private bucket with signed delivery, daily limits, moderation of images and orphan cleanup.
- **Requirements and rules:** FR-MEDIA-01, FR-MEDIA-03, FR-MEDIA-04, BR-MEDIA-04, BR-MEDIA-05, BR-SAFE-08
- **Dependencies:** MV-MOM-001, MV-ACT-003, MV-PROF-001
- **Frontend changes:** —
- **Backend changes:** media jobs and URL signer.
- **Database changes:** —
- **API endpoints:** EP-MEDIA-01, EP-MEDIA-02
- **Files/modules:** modules/media
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Private bucket and signed delivery
  - [ ] 2. Post image variants
  - [ ] 3. Limits
  - [ ] 4. Image screening
  - [ ] 5. Orphan cleanup
- **Acceptance criteria:** SR-07; held on flag; unpublished on provider outage.
- **Tests:** Pipeline tests with fixtures.

### MV-MEDIA-002: Video provider integration
- [ ] **Status:** NOT_STARTED
- **Description:** VideoProvider interface, Bunny implementation and fake, TUS credentials, webhook, reconciliation job.
- **Requirements and rules:** FR-MEDIA-02, FR-MEDIA-04, BR-MEDIA-02, BR-MEDIA-04
- **Dependencies:** MV-MEDIA-001
- **Frontend changes:** —
- **Backend changes:** platform/video.
- **Database changes:** provider fields.
- **API endpoints:** EP-MEDIA-01, EP-MEDIA-02, EP-MEDIA-05
- **Files/modules:** platform/video
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Provider interface and fake
  - [ ] 2. Create video and upload credentials
  - [ ] 3. Webhook
  - [ ] 4. Reconciliation
- **Acceptance criteria:** API key never sent to client; SR-13; missed webhook recovered.
- **Tests:** Fake provider tests; staging smoke against real library.

### MV-MEDIA-003: Video validation and screening
- [ ] **Status:** NOT_STARTED
- **Description:** Duration check, frame extraction with ffmpeg, frame screening, first-three-videos review, metadata verification.
- **Requirements and rules:** FR-MEDIA-02, BR-MEDIA-02, BR-MEDIA-03, BR-SAFE-08
- **Dependencies:** MV-MEDIA-002, MV-SAFE-004
- **Frontend changes:** —
- **Backend changes:** media.videoProcess job.
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** modules/media/video.job.ts
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Duration check
  - [ ] 2. Frame extraction
  - [ ] 3. Frame and caption screening
  - [ ] 4. First-three review
  - [ ] 5. Metadata verification
- **Acceptance criteria:** Delivered renditions carry no GPS (checked with ffprobe on staging); originals not retained.
- **Tests:** Job tests; staging metadata test.

### MV-MEDIA-004: Media deletion and purge
- [ ] **Status:** NOT_STARTED
- **Description:** Immediate inaccessibility, provider and storage purge, holds, relocation on moderation removal, deletion-pipeline registration.
- **Requirements and rules:** FR-MEDIA-03, FR-MOM-11, BR-MEDIA-06, BR-AUTH-08
- **Dependencies:** MV-MEDIA-002, MV-PRIV-001
- **Frontend changes:** —
- **Backend changes:** media.cleanup job.
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** modules/media
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Immediate hide
  - [ ] 2. Storage and provider purge
  - [ ] 3. Legal holds
  - [ ] 4. Moderation relocation
  - [ ] 5. Account deletion step
- **Acceptance criteria:** Purged within 7 days; held items kept; account deletion removes media.
- **Tests:** Integration with fakes.

### MV-MEDIA-005: Client upload manager
- [ ] **Status:** NOT_STARTED
- **Description:** Multi-photo and resumable video upload with progress, cancel, retry, client-side pre-checks.
- **Requirements and rules:** FR-MOM-01, FR-UI-03
- **Dependencies:** MV-MEDIA-002, MV-PROF-002
- **Frontend changes:** features/media (tus-js-client).
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-MEDIA-01, EP-MEDIA-02, EP-MEDIA-03, EP-MEDIA-04
- **Files/modules:** features/media
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Client pre-checks
  - [ ] 2. Multi-photo upload
  - [ ] 3. Resumable video
  - [ ] 4. Progress, cancel and retry
- **Acceptance criteria:** Interrupted video resumes; leaving composer warns.
- **Tests:** Component tests; manual mobile network test.

### MV-MOM-006: Create, read, edit and delete posts API
- [ ] **Status:** NOT_STARTED
- **Description:** Eligibility, type and caption rules, consent, time rule, memory limits, screening, statuses, counts.
- **Requirements and rules:** FR-MOM-01, FR-MOM-02, FR-MOM-10, FR-MOM-11, FR-MOM-12, BR-MOM-01, BR-MOM-02, BR-MOM-05, BR-MOM-07, BR-MOM-15, BR-MEM-02, BR-MEM-03, BR-MOM-16, BR-SAFE-10
- **Dependencies:** MV-MOM-002, MV-MEDIA-003, MV-MEDIA-004, MV-MEDIA-006
- **Frontend changes:** —
- **Backend changes:** modules/moments; updates visible_widely_at when activity times change.
- **Database changes:** —
- **API endpoints:** EP-MOM-01, EP-MOM-02, EP-MOM-03, EP-MOM-04
- **Files/modules:** modules/moments, modules/activities
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Eligibility
  - [ ] 2. Type and caption rules
  - [ ] 3. Consent and time rule
  - [ ] 4. Memory limits
  - [ ] 5. Create with statuses
  - [ ] 6. Read, edit and delete
- **Acceptance criteria:** One-time and non-participants refused; responses never include exact location.
- **Tests:** Eligibility, visibility and leak tests.

### MV-MOM-007: Post composer and photo post view
- [ ] **Status:** NOT_STARTED
- **Description:** Composer with reorder, activity picker, visibility, consent, processing states; photo carousel with alt text; add-memories prompt.
- **Requirements and rules:** FR-MOM-01, FR-MOM-02, FR-MOM-09, NFR-03
- **Dependencies:** MV-MOM-006, MV-MEDIA-005
- **Frontend changes:** features/moments.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-MOM-01, EP-MOM-02, EP-MOM-03, EP-MOM-04
- **Files/modules:** features/moments
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Media picker and reorder
  - [ ] 2. Activity and visibility
  - [ ] 3. Consent
  - [ ] 4. Processing states
  - [ ] 5. Carousel and alt text
  - [ ] 6. Add-memories prompt
- **Acceptance criteria:** UF-13 works; default visibility from settings; held and failed states explained.
- **Tests:** Component and E2E E6.

### MV-MOM-008: Likes and comments API
- [ ] **Status:** NOT_STARTED
- **Description:** Idempotent likes, comments with one reply level, owner controls, counters, screening, limits.
- **Requirements and rules:** FR-MOM-03, BR-MOM-11
- **Dependencies:** MV-MOM-006, MV-AUTH-004
- **Frontend changes:** —
- **Backend changes:** modules/social.
- **Database changes:** —
- **API endpoints:** EP-MOM-08, EP-MOM-09, EP-MOM-10, EP-MOM-11, EP-MOM-12
- **Files/modules:** modules/social
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Like and unlike
  - [ ] 2. Comment list and create
  - [ ] 3. Reply depth
  - [ ] 4. Owner delete and toggle
  - [ ] 5. Counters and screening
- **Acceptance criteria:** Counters match rows under concurrency; hidden posts reject all actions.
- **Tests:** Concurrency and permission tests.

### MV-MOM-009: Likes and comments interface
- [ ] **Status:** NOT_STARTED
- **Description:** Optimistic like, comment sheet/panel, replies, delete, comments off.
- **Requirements and rules:** FR-MOM-03, FR-UI-03
- **Dependencies:** MV-MOM-008, MV-MOM-007
- **Frontend changes:** features/moments/comments.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-MOM-08, EP-MOM-09, EP-MOM-10, EP-MOM-11, EP-MOM-12
- **Files/modules:** features/moments
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Optimistic like
  - [ ] 2. Comment sheet and panel
  - [ ] 3. Replies
  - [ ] 4. Delete and disabled states
- **Acceptance criteria:** Rollback on failure; guests prompted to sign up.
- **Tests:** Component tests.

### MV-MOM-010: Tags and mentions
- [ ] **Status:** NOT_STARTED
- **Description:** Tag co-participants with approval, mention parsing honouring policy, tag inbox; blocking removes tags and mentions between the two users.
- **Requirements and rules:** FR-MOM-10, BR-MOM-13, BR-MOM-14
- **Dependencies:** MV-MOM-008, MV-MOM-005, MV-MOM-007
- **Frontend changes:** tag picker, mention autocomplete limited to visible users, approval screen.
- **Backend changes:** services.
- **Database changes:** —
- **API endpoints:** EP-MOM-13, EP-MOM-14, EP-MOM-15
- **Files/modules:** modules/social, features/moments
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Tag create and respond
  - [ ] 2. Tag inbox
  - [ ] 3. Mention parsing and policy
  - [ ] 4. Block cleanup
- **Acceptance criteria:** Unapproved tag invisible; mention grants no access.
- **Tests:** Permission tests.

### MV-MOM-011: Content reporting and consent takedown
- [ ] **Status:** NOT_STARTED
- **Description:** Add post and comment report targets, "I appear in this" immediate hide, moderator preview and removal of media.
- **Requirements and rules:** FR-SAFE-02, FR-SAFE-05, FR-MOM-10, BR-SAFE-04, BR-SAFE-05
- **Dependencies:** MV-MOM-008, MV-MOD-002, MV-MOD-004
- **Frontend changes:** report entry points and admin media preview.
- **Backend changes:** target registry entries.
- **Database changes:** —
- **API endpoints:** EP-SAFE-01, EP-ADM-02, EP-ADM-03
- **Files/modules:** modules/safety, features/admin
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Post and comment targets
  - [ ] 2. Consent takedown
  - [ ] 3. Moderator media preview
  - [ ] 4. Removal
- **Acceptance criteria:** Hide is immediate; restore possible; first-video review works from the queue.
- **Tests:** Integration and E2E E8.

### MV-MOM-012: Social notifications
- [ ] **Status:** NOT_STARTED
- **Description:** Events for likes, comments, replies, mentions, follows, tags, memory additions and media status with grouping.
- **Requirements and rules:** FR-NOTIF-04, BR-NOTIF-06
- **Dependencies:** MV-MOM-010, MV-NOTIF-006, MV-MOM-003
- **Frontend changes:** —
- **Backend changes:** handlers.
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** modules/notifications
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Like and comment events
  - [ ] 2. Follow and tag events
  - [ ] 3. Memory and media events
  - [ ] 4. Grouping and preferences
- **Acceptance criteria:** Respects preferences, blocks and visibility; one-time users receive none.
- **Tests:** Table-driven integration tests.

### MV-MEDIA-006: Child-safety detection and escalation
- [ ] **Status:** NOT_STARTED
- **Description:** Integrate the chosen detection service behind an adapter for all images (post, avatar, cover) and video, quarantine matches, preserve evidence, escalate, and refuse to enable production uploads without it. Blocked on the owner choosing the service [D-17] and writing the reporting procedure with a qualified adviser [D-19].
- **Requirements and rules:** FR-SAFE-05, BR-SAFE-09, BR-SAFE-10, SR-19
- **Dependencies:** MV-MEDIA-003, MV-MEDIA-001, MV-MOD-002
- **Frontend changes:** Moderator console shows an urgent escalated case without rendering the matched media.
- **Backend changes:** Detection adapter and fake, hooks in image and video processing, quarantine, escalation, startup check.
- **Database changes:** Detection result stored in media_assets.moderation_result; case priority urgent.
- **API endpoints:** —
- **Files/modules:** platform/childsafety, modules/media, modules/moderation
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Adapter and fake
  - [ ] 2. Image hook
  - [ ] 3. Video frame or provider hook
  - [ ] 4. Quarantine and evidence preservation
  - [ ] 5. Escalation and upload gate
- **Acceptance criteria:** A simulated match is never visible and opens an urgent case; service outage keeps media unpublished; production start with uploads enabled and no provider fails.
- **Tests:** Integration tests with the fake only (never real material); vendor test method on staging.

## Milestone 12: Vertical video feed and media delivery

### MV-MOM-013: Moments feed APIs
- [ ] **Status:** NOT_STARTED
- **Description:** Gallery and video feeds with scopes, area filter, author-spacing rule, keyset pagination; playback token endpoint.
- **Requirements and rules:** FR-MOM-05, FR-MOM-06, FR-MEDIA-03, BR-MOM-08
- **Dependencies:** MV-MOM-006, MV-MOM-003
- **Frontend changes:** —
- **Backend changes:** feed repository.
- **Database changes:** —
- **API endpoints:** EP-MOM-05, EP-MOM-06, EP-MOM-07
- **Files/modules:** modules/moments
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Gallery query
  - [ ] 2. Video query
  - [ ] 3. Author spacing
  - [ ] 4. Area and following scopes
  - [ ] 5. Playback token
- **Acceptance criteria:** Only visible ready posts; tokens expire within 1 h; no N+1 queries.
- **Tests:** Visibility matrix on feeds; load test.

### MV-MOM-014: Vertical video player
- [ ] **Status:** NOT_STARTED
- **Description:** Full-screen snap feed, single autoplay, mute memory, tap pause, seek, next-item preload, HLS fallback, buffering and error states.
- **Requirements and rules:** FR-MOM-05, FR-MEDIA-02, NFR-04, NFR-03, FR-UI-02
- **Dependencies:** MV-MOM-013, MV-UI-004
- **Frontend changes:** features/moments/video.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-MOM-06, EP-MOM-07
- **Files/modules:** features/moments/video
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Snap feed
  - [ ] 2. Single autoplay
  - [ ] 3. Mute and pause
  - [ ] 4. Seek
  - [ ] 5. Preload next
  - [ ] 6. HLS fallback and error states
- **Acceptance criteria:** F10 player behaviour; honours reduced motion and data saver; memory stable after 50 swipes.
- **Tests:** Component tests; manual iOS and Android.

### MV-MOM-015: Video overlay actions and activity link
- [ ] **Status:** NOT_STARTED
- **Description:** Creator, caption, activity chip, like, comment, share, report, "Do something like this".
- **Requirements and rules:** FR-MOM-03, FR-MOM-05, FR-MOM-06
- **Dependencies:** MV-MOM-014, MV-MOM-009, MV-MOM-011
- **Frontend changes:** overlay.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-MOM-08, EP-MOM-09, EP-MOM-10, EP-SAFE-01
- **Files/modules:** features/moments/video
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Creator and caption
  - [ ] 2. Activity chip
  - [ ] 3. Like, comment, share
  - [ ] 4. Report
  - [ ] 5. Do-something-like-this
- **Acceptance criteria:** Keyboard operable; layout distinct from other platforms.
- **Tests:** Component and E2E E7.

### MV-MOM-016: Moments home and gallery
- [ ] **Status:** NOT_STARTED
- **Description:** Watch/Gallery and scope switches, mosaic, profile posts, empty states, guest viewing.
- **Requirements and rules:** FR-MOM-06, FR-MOM-08, FR-UI-04
- **Dependencies:** MV-MOM-013, MV-MOM-007
- **Frontend changes:** features/moments.
- **Backend changes:** profile posts query.
- **Database changes:** —
- **API endpoints:** EP-MOM-05, EP-PROF-04
- **Files/modules:** features/moments, modules/profile
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Scope and mode switches
  - [ ] 2. Mosaic
  - [ ] 3. Profile posts
  - [ ] 4. Guest view and empty states
- **Acceptance criteria:** Visibly distinct from activity discovery; dark immersive treatment.
- **Tests:** Component tests.

### MV-MOM-017: Sharing public posts
- [ ] **Status:** NOT_STARTED
- **Description:** Web Share and copy link, Open Graph share page.
- **Requirements and rules:** FR-MOM-03, BR-MOM-10
- **Dependencies:** MV-MOM-016, MV-DISC-007
- **Frontend changes:** share action.
- **Backend changes:** share route.
- **Database changes:** —
- **API endpoints:** EP-SYS-03
- **Files/modules:** modules/share
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Share route for public posts only
  - [ ] 2. Web Share and copy
  - [ ] 3. Revocation test
- **Acceptance criteria:** Non-public posts return 404 and have no share control.
- **Tests:** Visibility tests.

## Milestone 13: Collaborative activity memories

### MV-MEM-001: Memory API
- [ ] **Status:** NOT_STARTED
- **Description:** Memory view, host cap, close contributions, cover, detach.
- **Requirements and rules:** FR-MOM-07, BR-MEM-01, BR-MEM-02, BR-MEM-04, BR-MEM-05, BR-MOM-06
- **Dependencies:** MV-MOM-006
- **Frontend changes:** —
- **Backend changes:** modules/memories.
- **Database changes:** —
- **API endpoints:** EP-MEM-01, EP-MEM-02, EP-MEM-03
- **Files/modules:** modules/memories
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Memory view
  - [ ] 2. Host cap
  - [ ] 3. Close contributions and cover
  - [ ] 4. Detach
- **Acceptance criteria:** Per-viewer contributions only; lowering cap applies at once; host cannot edit others' posts.
- **Tests:** Visibility and permission tests.

### MV-MEM-002: Memory page and contribution flow
- [ ] **Status:** NOT_STARTED
- **Description:** Mosaic, contributors, Add yours, links from activity, post and profile.
- **Requirements and rules:** FR-MOM-07, FR-MOM-08, FR-UI-02, FR-UI-03
- **Dependencies:** MV-MEM-001, MV-MOM-016
- **Frontend changes:** features/memories.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** EP-MEM-01, EP-MOM-01
- **Files/modules:** features/memories
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Memory page
  - [ ] 2. Contributors
  - [ ] 3. Add-yours flow
  - [ ] 4. Links from activity, post and profile
- **Acceptance criteria:** UF-16 works; avatars shown only for authors of visible posts.
- **Tests:** Component and two-user E2E.

### MV-MEM-003: Host controls and contribution reminders
- [ ] **Status:** NOT_STARTED
- **Description:** Cap, close and detach controls; post-activity prompt to participants.
- **Requirements and rules:** FR-MOM-07, FR-MOM-11, FR-NOTIF-04, BR-MEM-02, BR-MOM-15
- **Dependencies:** MV-MEM-002, MV-MOM-012
- **Frontend changes:** host controls and prompt card.
- **Backend changes:** reminder event after completion.
- **Database changes:** —
- **API endpoints:** EP-MEM-02, EP-MEM-03
- **Files/modules:** features/memories, modules/memories
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Cap and close controls
  - [ ] 2. Detach action
  - [ ] 3. Post-activity prompt
- **Acceptance criteria:** Prompt once; none to removed or one-time users beyond upgrade offer.
- **Tests:** Integration and component tests.

## Milestone 14: Integration, testing and deployment

### MV-TEST-001: End-to-end journey suite
- [ ] **Status:** NOT_STARTED
- **Description:** Automate E1 to E9 on mobile and desktop projects.
- **Requirements and rules:** NFR-06, FR-UI-02
- **Dependencies:** MV-MEM-003, MV-MOM-015, MV-MOD-004
- **Frontend changes:** —
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** e2e/
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. E1 to E3
  - [ ] 2. E4 and E5
  - [ ] 3. E6 and E7
  - [ ] 4. E8 and E9
- **Acceptance criteria:** Green in CI and staging.
- **Tests:** The suite itself.

### MV-TEST-002: Security and privacy verification
- [ ] **Status:** NOT_STARTED
- **Description:** Run all mandatory suites, ID-swapping sweep over every endpoint, header and cookie scan; fix findings.
- **Requirements and rules:** NFR-01, NFR-02, FR-DISC-05, FR-MOM-12
- **Dependencies:** MV-TEST-001
- **Frontend changes:** —
- **Backend changes:** fixes.
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** test/security
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Location leak sweep
  - [ ] 2. Authorisation and ID-swap sweep
  - [ ] 3. Visibility and media suites
  - [ ] 4. Headers and session suite
- **Acceptance criteria:** SR-01 to SR-16 each linked to a passing test or recorded manual check.
- **Tests:** Security suites.

### MV-TEST-003: Accessibility and responsive audit
- [ ] **Status:** NOT_STARTED
- **Description:** Automated and manual WCAG 2.2 AA audit across themes and breakpoints; verify all state coverage.
- **Requirements and rules:** NFR-03, NFR-08, FR-UI-02, FR-UI-03, FR-UI-04
- **Dependencies:** MV-TEST-001
- **Frontend changes:** fixes.
- **Backend changes:** —
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** apps/web
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Automated scan
  - [ ] 2. Keyboard pass
  - [ ] 3. Screen-reader pass
  - [ ] 4. Breakpoint and state audit
- **Acceptance criteria:** No serious or critical violations; keyboard-only and screen-reader pass of journeys.
- **Tests:** axe plus manual checklist.

### MV-TEST-004: Performance and load
- [ ] **Status:** NOT_STARTED
- **Description:** k6 for discovery, feed and accept; bundle budgets; query plans.
- **Requirements and rules:** NFR-04
- **Dependencies:** MV-TEST-001
- **Frontend changes:** —
- **Backend changes:** tuning.
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** load/
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Load scripts
  - [ ] 2. Query plans
  - [ ] 3. Bundle budgets
  - [ ] 4. Video start time
- **Acceptance criteria:** NFR-04 targets met or documented exceptions.
- **Tests:** Load reports.

### MV-OPS-007: Observability and alerts
- [ ] **Status:** NOT_STARTED
- **Description:** Sentry in all apps with scrubbing, uptime, queue and media alerts, spend alerts.
- **Requirements and rules:** NFR-07, FR-MEDIA-04
- **Dependencies:** MV-OPS-006, MV-MEDIA-002
- **Frontend changes:** —
- **Backend changes:** instrumentation.
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** platform/logger
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Error tracking with scrubbing
  - [ ] 2. Uptime
  - [ ] 3. Queue and media alerts
  - [ ] 4. Spend alerts
- **Acceptance criteria:** Test error and failed job reach a real inbox with no personal data.
- **Tests:** Alert drill.

### MV-OPS-008: Backups, runbooks and kill switches
- [ ] **Status:** NOT_STARTED
- **Description:** Backup restore rehearsal; UPLOADS_ENABLED and REGISTRATION_ENABLED flags; runbooks.
- **Requirements and rules:** NFR-05
- **Dependencies:** MV-OPS-006
- **Frontend changes:** —
- **Backend changes:** flags.
- **Database changes:** —
- **API endpoints:** —
- **Files/modules:** config, docs/runbooks
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Restore rehearsal
  - [ ] 2. Kill switches
  - [ ] 3. Runbooks
- **Acceptance criteria:** Restore performed and timed; flags verified.
- **Tests:** Drill.

### MV-OPS-009: Production deployment and launch checklist
- [ ] **Status:** NOT_STARTED
- **Description:** Provision production per DEPLOYMENT_GUIDE and complete its checklist; publish human-approved legal pages.
- **Requirements and rules:** NFR-05, NFR-02
- **Dependencies:** MV-TEST-002, MV-TEST-003, MV-TEST-004, MV-OPS-007, MV-OPS-008, MV-MEDIA-006
- **Frontend changes:** legal page routes.
- **Backend changes:** production config.
- **Database changes:** Production migrate and seed.
- **API endpoints:** EP-SYS-01
- **Files/modules:** render.yaml, vercel.json
- **Steps (each independently verifiable, with its own test):**
  - [ ] 1. Production provisioning
  - [ ] 2. Legal pages
  - [ ] 3. Admin and seeds
  - [ ] 4. Launch checklist sign-off
- **Acceptance criteria:** Checklist signed by the owner; smoke journeys pass in production.
- **Tests:** Production smoke.
