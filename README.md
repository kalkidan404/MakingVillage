# MakeVillage

**Good things happen together.** — *Find your people. Make something happen.*

MakeVillage is a location-based activity discovery and participation platform built with React, TypeScript, Vite, Tailwind CSS, Node.js, Express 5, PostgreSQL + PostGIS, and Prisma.

## Architecture (Version 1 Scope)
- **Monorepo:** npm workspaces (`packages/shared`, `apps/api`, `apps/web`)
- **Frontend (`apps/web`):** React 18, TypeScript, Vite, Tailwind CSS v4, TanStack Query, React Router. Implements both **Warm porcelain (Light)** and **Warm espresso** (Dark) themes from the approved Figma designs.
- **Backend (`apps/api`):** Node.js, Express 5, TypeScript, Prisma ORM, PostgreSQL + PostGIS.
- **Core Features:**
  - Authentication & user accounts (18+ DOB check, email verification, JWT + rotating refresh cookies, profile & theme/area preferences)
  - Location-based activity discovery (PostGIS `ST_DWithin` / `ST_Distance` on deterministic `0.01°` grid-snapped `public_point`, search, category/date/time filters, spontaneous strip)
  - Activity creation & management (3-step wizard, edit with material-change notifications, cancel, pause/resume)
  - Request-to-join participation system (transactional `SELECT ... FOR UPDATE` preventing overbooking, host accept/reject/remove, applicant withdraw/leave)
  - Exact location privacy (`activity_private_locations` revealed only to host and `ACCEPTED` participants)
  - Essential in-app notifications

---

## Local Setup (Supabase PostgreSQL — No Docker or WSL2 Required)

1. **Create or open a Supabase project** at [supabase.com](https://supabase.com).
2. **Enable PostGIS:**
   - In Supabase Dashboard, go to **Database → Extensions**, search for `postgis`, and enable it (or run [enable-postgis.sql](apps/api/prisma/enable-postgis.sql) in the SQL Editor).
3. **Configure environment variables:**
   - Copy `.env.example` to `.env` (and `apps/api/.env`).
   - Set `DATABASE_URL` (Supabase pooler connection string, e.g. port `6543` with `?pgbouncer=true&sslmode=require` or session pooler port `5432`) and `DIRECT_URL` (Supabase direct/session connection string on port `5432` with `?sslmode=require`).
4. **Install dependencies and generate Prisma client:**
   ```bash
   npm install
   npm run db:generate
   ```
5. **Run database migrations and seed demo data:**
   ```bash
   npm run db:migrate -- --name init
   npm run db:seed
   ```
6. **Start the API and Web dev servers:**
   ```bash
   npm run dev
   ```
   - Web app: `http://localhost:5173`
   - API server: `http://localhost:4000/api/v1/health`

---

## Optional: Local Docker PostGIS Setup

If you prefer running PostgreSQL + PostGIS locally via Docker instead of Supabase:
1. Start Docker Desktop and run:
   ```bash
   docker compose up -d
   ```
2. Set both `DATABASE_URL` and `DIRECT_URL` in `apps/api/.env` to:
   ```
   postgresql://makevillage:makevillage_dev@localhost:5433/makevillage?schema=public
   ```
3. Run `npm run db:migrate -- --name init`, `npm run db:seed`, and `npm run dev`.

---

## Testing & Verification
```bash
npm run typecheck
npm run build
npm test
```

Demo login credentials (after `npm run db:seed`):
- Email: `alex@makevillage.local`
- Password: `Password123!`
