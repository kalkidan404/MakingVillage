# Implementation Tasks (Version 1 Scope)

Checklist for MakeVillage Version 1. Status values: `NOT_STARTED`, `IN_PROGRESS`, `BLOCKED`, `COMPLETED`.

> **Scope Revision:** All tasks related to chat/messaging (`MV-MSG-*`), Moments/social feeds (`MV-MOM-*`, `MV-MEM-*`), video pipelines, and moderation/admin (`MV-MOD-*`, `MV-SAFE-*` moderation queues) have been removed per product owner decision.

## Milestone 0: Project setup and technical foundation

### MV-OPS-001: Initialise monorepo and tooling
- **Status:** COMPLETED
- **Description:** npm workspace monorepo with `apps/web`, `apps/api`, `packages/shared`; strict TypeScript, ESLint/formatting, Vitest.
- **Dependencies:** None
- **Files/modules:** `package.json`, `tsconfig.base.json`, `apps/web`, `apps/api`, `packages/shared`
- **Acceptance criteria:** Root install, type-check, test, and build scripts work cleanly.
- **Tests:** Smoke unit test in `packages/shared`.

### MV-OPS-002: Local database and Prisma 7 baseline
- **Status:** BLOCKED
- **Description:** Docker Compose with PostgreSQL+PostGIS (`postgis/postgis`); Prisma `^7` schema and migrations; seed script with categories and realistic demo activities.
- **Dependencies:** MV-OPS-001
- **Files/modules:** `docker-compose.yml`, `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations`, `apps/api/prisma/seed.ts`
- **Acceptance criteria:** Migrations run cleanly from empty PostGIS database; `ST_DWithin` and `ST_Distance` work; seed populates categories and demo activities.
- **Tests:** Integration test verifying PostGIS connection and version.

### MV-OPS-003: Validated configuration and HTTP foundation
- **Status:** COMPLETED
- **Description:** Zod-validated environment config, Express 5 app with request ID, JSON limit, `AppError` envelope, security headers, CORS allow-list, `/api/v1/health`.
- **Dependencies:** MV-OPS-001, MV-OPS-002
- **Files/modules:** `apps/api/src/config/env.ts`, `apps/api/src/http/`, `apps/api/src/app.ts`
- **Acceptance criteria:** Health endpoint returns 200; invalid requests return structured error envelope without stack traces.
- **Tests:** Integration tests for health endpoint and error envelope.

## Milestone 1: Frontend foundation and design system (Figma Source of Truth)

### MV-UI-001: Design tokens, typography, and Light/Dark theme system
- **Status:** COMPLETED
- **Description:** Implement Warm Porcelain (Light) and Warm Espresso (Dark) CSS variables matching the approved Figma Make designs, `Cormorant Garamond` / `Fraunces` + `Plus Jakarta Sans` fonts, and persistent theme toggle (`light` / `dark` / `system`).
- **Dependencies:** MV-OPS-001
- **Files/modules:** `apps/web/src/styles/tokens.css`, `apps/web/src/index.css`, `apps/web/src/app/ThemeProvider.tsx`
- **Acceptance criteria:** Both light and dark palettes match the Figma prototypes; zero flash on load.
- **Tests:** Unit test for theme resolution and persistence.

### MV-UI-002: Responsive navigation shell and reusable UI primitives
- **Status:** COMPLETED
- **Description:** Sticky top navbar (desktop) + bottom tab bar (mobile) with `Discover`, `My activities`, `Notifications` bell, `+ Create`, and `Profile` / `Sign in` (no `Moments`, `Messages`, or `Admin`). Reusable Button, Card, Modal, Input, Badge, and Toast components.
- **Dependencies:** MV-UI-001
- **Files/modules:** `apps/web/src/components/layout/`, `apps/web/src/components/ui/`
- **Acceptance criteria:** Responsive across mobile, tablet, and desktop; matches Figma header and mobile bottom bar.
- **Tests:** Component render tests for navigation and primitives.

## Milestone 2: Authentication and user profiles

### MV-AUTH-001: Authentication backend (Register, Verify, Login, Logout, Refresh, Password Reset/Change)
- **Status:** IN_PROGRESS
- **Description:** Argon2id/bcrypt password hashing, 18+ DOB validation, JWT access cookie (`mv_at`) + rotating refresh token (`mv_rt`) + CSRF protection, email verification code (logged/surfaced cleanly in dev mode), password reset & change.
- **Dependencies:** MV-OPS-002, MV-OPS-003
- **Files/modules:** `apps/api/src/modules/auth/`, `packages/shared/src/schemas/auth.ts`
- **Acceptance criteria:** Under-18 rejected; unverified users cannot perform protected writes; refresh rotation and logout revoke sessions.
- **Tests:** Integration tests for register, verify, login, logout, refresh rotation, and 18+ boundary.

### MV-PROF-001: Profile and user preferences backend & UI
- **Status:** IN_PROGRESS
- **Description:** `GET /me`, `PATCH /me/profile`, `GET /me/settings`, `PATCH /me/settings`, `PUT /me/settings/home-area`, `GET /users/:username`. Frontend Auth modal/page and Profile & Settings page matching Figma.
- **Dependencies:** MV-AUTH-001, MV-UI-002
- **Files/modules:** `apps/api/src/modules/profile/`, `apps/web/src/features/auth/`, `apps/web/src/features/profile/`
- **Acceptance criteria:** Users can register, log in, edit bio/interests/gender visibility, set home area/radius, and toggle theme.
- **Tests:** API integration tests for profile & settings; UI form validation tests.

## Milestone 3: Activities, location privacy, and discovery

### MV-ACT-001: Activity creation, editing, cancellation, and location privacy backend
- **Status:** IN_PROGRESS
- **Description:** `POST /activities`, `PATCH /activities/:id`, `POST /activities/:id/cancel`, `GET /activities/:id`, `GET /activities/:id/manage`, `GET /activities/:id/private-location`. Grid-snapped `public_point` (`0.01°`) and separate `activity_private_locations` table.
- **Dependencies:** MV-AUTH-001
- **Files/modules:** `apps/api/src/modules/activities/`, `packages/shared/src/schemas/activity.ts`
- **Acceptance criteria:** Exact location is never returned in public endpoints; only host and `ACCEPTED` participants receive `private-location`.
- **Tests:** Integration tests for CRUD, material-change detection, cancellation, and exact-location leak prevention.

### MV-DISC-001: Location-based activity discovery and search
- **Status:** IN_PROGRESS
- **Description:** `GET /activities` with PostGIS `ST_DWithin` radius filter, keyword search, category filter, date/time-of-day filter, `hasSpots` filter, sort (`soonest`, `nearest`, `newest`), and cursor/page pagination. `GET /categories`.
- **Dependencies:** MV-ACT-001
- **Files/modules:** `apps/api/src/modules/discovery/`, `apps/web/src/features/home/`, `apps/web/src/features/discover/`
- **Acceptance criteria:** Guests can browse and filter activities; distances computed from `public_point` only.
- **Tests:** PostGIS radius and filter integration tests.

### MV-ACT-002: Activity Detail, Create Wizard, and Discovery UI
- **Status:** COMPLETED
- **Description:** Home landing page (arch hero + search bar + "Around you" + categories + "How it works"), Discover page (location modal, filter pills, "Happening soon" strip, asymmetric grid), Activity Detail page (sticky booking card + exact meeting point reveal), and 3-step Create/Edit Activity wizard matching Figma.
- **Dependencies:** MV-DISC-001, MV-UI-002
- **Files/modules:** `apps/web/src/features/activities/`
- **Acceptance criteria:** Full end-to-end creation, discovery, filtering, and detail viewing connected to real API.
- **Tests:** Component tests for Create wizard and Activity Detail states.

## Milestone 4: Request-to-join participation system

### MV-JOIN-001: Transactional participation backend
- **Status:** IN_PROGRESS
- **Description:** `POST /activities/:id/join-requests`, `POST /participations/:id/withdraw`, `GET /activities/:id/join-requests`, `POST /participations/:id/accept`, `POST /participations/:id/reject`, `POST /participations/:id/remove`, `POST /participations/:id/leave`, `GET /me/activities`, `GET /activities/:id/participants`. Row-locked transactions (`SELECT ... FOR UPDATE`) preventing overbooking and duplicates.
- **Dependencies:** MV-ACT-001
- **Files/modules:** `apps/api/src/modules/participation/`, `packages/shared/src/schemas/participation.ts`
- **Acceptance criteria:** Parallel accept requests cannot exceed `spotsNeeded`; duplicate requests prevented; state transitions strictly enforced.
- **Tests:** Concurrency overbooking test, duplicate request test, and state transition tests.

### MV-JOIN-002: Participation & Host Management UI
- **Status:** COMPLETED
- **Description:** Request-to-join modal (with note + 18+ confirmation), My Activities page (`Upcoming`, `Hosting`, `Pending`, `Past` tabs), and Host Manage Activity page/modal (pending requests with Accept/Reject, approved participants with Remove, pause/edit/cancel controls).
- **Dependencies:** MV-JOIN-001, MV-ACT-002
- **Files/modules:** `apps/web/src/features/participation/`
- **Acceptance criteria:** Users can request, withdraw, leave; hosts can accept, reject, remove, pause, edit, and cancel.
- **Tests:** UI integration tests for join and host approval flows.

## Milestone 5: Notifications

### MV-NOTIF-001: Essential in-app notifications backend & UI
- **Status:** IN_PROGRESS
- **Description:** `GET /notifications`, `POST /notifications/read` (single or all). Notifications generated transactionally for join requests, accept/reject decisions, withdrawals/leaves/removals, material activity updates, and cancellations. Notification drawer/modal in header with unread badge.
- **Dependencies:** MV-JOIN-001, MV-UI-002
- **Files/modules:** `apps/api/src/modules/notifications/`, `apps/web/src/features/notifications/`
- **Acceptance criteria:** Hosts and participants receive accurate notifications and can mark them read.
- **Tests:** Integration tests verifying notification creation on join/accept/reject/cancel.

## Milestone 6: Integration, end-to-end testing & deployment prep

### MV-TEST-001: End-to-end verification and deployment configuration
- **Status:** BLOCKED
- **Description:** Full E2E verification of all user flows (guest browse, register/login, create activity, request to join, host accept/reject, exact location reveal, notifications, light & dark modes, responsive layouts), plus production build & deployment config (`docker-compose.yml`, `.env.example`, `README.md`).
- **Dependencies:** MV-JOIN-002, MV-NOTIF-001
- **Files/modules:** `apps/api/test/`, `apps/web/`, `README.md`, `docker-compose.yml`
- **Acceptance criteria:** All unit, integration, and build checks pass; application runs cleanly locally.
- **Tests:** Full API integration suite + frontend build + live browser E2E verification.
