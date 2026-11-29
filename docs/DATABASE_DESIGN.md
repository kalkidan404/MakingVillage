# Database Design (Version 1 Scope)

PostgreSQL with **PostGIS**, `pg_trgm` and `citext`. Prisma ORM **7.x, pinned** (or compatible Prisma 7 schema with `Unsupported("geography(Point,4326)")` for geospatial columns, read/written via parameterized `$queryRaw` / `$executeRaw`).

> **Scope Revision:** Excluded features (chat/messaging, Moments/posts/comments/likes/follows/memories, and moderation cases/reports/actions) have been removed from this schema.

## 1. Conventions
- Primary keys: UUID (`uuid()`). Timestamps `timestamptz` in UTC: `created_at`, `updated_at`.
- Application tables live in schema `app` (or `public` when running locally with PostGIS in `public`). Using `public` or `app` with `search_path` including `public` ensures PostGIS functions (`ST_DWithin`, `ST_Distance`, `ST_MakePoint`) are always resolved cleanly.

## 2. Entity Relationships
```mermaid
erDiagram
  users ||--|| profiles : has
  users ||--|| user_settings : has
  users ||--o{ sessions : has
  users ||--o{ notifications : receives
  users ||--o{ category_subscriptions : subscribes
  users ||--o{ activities : hosts
  categories ||--o{ activities : classifies
  activities ||--|| activity_private_locations : hides
  activities ||--o{ participations : has
  users ||--o{ participations : makes
  participations ||--o{ participation_events : logs
```

## 3. Tables

### Identity
- **users** — `id PK`, `email citext U`, `password_hash`, `status (PENDING_VERIFICATION | ACTIVE | DELETED)`, `email_verified_at?`, `date_of_birth date`, `terms_accepted_at`, `token_version int default 1`, `created_at`, `updated_at`.
- **profiles** — `user_id PK FK→users`, `display_name`, `username citext U`, `bio?`, `avatar_url?`, `interests text[]`, `gender?`, `gender_self_text?`, `gender_visibility (PRIVATE | ON_PROFILE) default PRIVATE`, `updated_at`.
- **user_settings** — `user_id PK FK→users`, `theme (SYSTEM | LIGHT | DARK) default SYSTEM`, `home_point geography?`, `home_label?`, `radius_km int default 10`, `nearby_enabled bool default false`, `nearby_all_categories bool default true`, `email_activity_updates bool default true`, `updated_at`.
- **category_subscriptions** — PK `(user_id, category_id)`.
- **sessions** — `id PK`, `user_id FK→users`, `family_id`, `refresh_token_hash U`, `expires_at`, `rotated_at?`, `revoked_at?`, `user_agent?`, `last_used_at`, `created_at`.
- **auth_codes** — `id PK`, `user_id? FK→users`, `email_hash`, `purpose (VERIFY | RESET)`, `code_hash`, `attempts int default 0`, `expires_at`, `consumed_at?`, `created_at`.

### Activities
- **categories** — `id PK`, `slug U`, `name`, `icon_key`, `sort_order int default 0`.
- **activities** — `id PK`, `host_id FK→users`, `category_id FK→categories`, `title`, `description`, `requirements?`, `start_at`, `end_at`, `timezone`, `area_label`, `public_point geography(Point,4326)`, `existing_count int default 1`, `spots_needed int`, `accepted_count int default 0`, `host_gender?`, `preferred_gender? (EVERYONE | WOMEN | MEN)`, `join_paused bool default false`, `allow_late_join bool default false`, `cover_url?`, `status (PUBLISHED | COMPLETED | CANCELLED) default PUBLISHED`, `cancel_reason?`, `cancelled_at?`, `material_updated_at?`, `version int default 1`, `created_at`, `updated_at`.
  - Constraints: `CHECK (accepted_count >= 0 AND accepted_count <= spots_needed)`, `CHECK (spots_needed BETWEEN 1 AND 50)`, `CHECK (existing_count BETWEEN 1 AND 50)`, `CHECK (end_at > start_at)`.
  - Indexes: GiST `(public_point)`, `(status, start_at)`, `(host_id, start_at)`, `(category_id, start_at)`.
- **activity_private_locations** — `activity_id PK FK→activities ON DELETE CASCADE`, `exact_point geography(Point,4326)`, `address?`, `instructions?`.
  - Stored separately so default activity queries never leak exact coordinates, address, or meeting instructions.

### Participation
- **participations** — `id PK`, `activity_id FK→activities`, `user_id FK→users`, `status (PENDING | ACCEPTED | REJECTED | WITHDRAWN | LEFT | REMOVED | EXPIRED)`, `note?`, `request_count int default 1`, `decided_by?`, `decided_at?`, `removal_reason?`, `created_at`, `updated_at`.
  - `UNIQUE (activity_id, user_id)` prevents duplicate requests.
  - Indexes: `(activity_id, status)`, `(user_id, status)`.
- **participation_events** — `id PK`, `participation_id FK→participations`, `from_status?`, `to_status`, `actor_id?`, `created_at`.

### Notifications
- **notifications** — `id PK`, `user_id FK→users`, `type (JOIN_REQUESTED | JOIN_ACCEPTED | JOIN_REJECTED | PARTICIPANT_WITHDRAWN | PARTICIPANT_LEFT | PARTICIPANT_REMOVED | ACTIVITY_UPDATED | ACTIVITY_CANCELLED)`, `actor_id?`, `activity_id?`, `title`, `body`, `data jsonb?`, `read_at?`, `created_at`.
  - Indexes: `(user_id, created_at desc)`, partial `(user_id) WHERE read_at IS NULL`.

## 4. Critical Transactions
- **Accept request:**
  ```sql
  BEGIN;
    SELECT * FROM activities WHERE id = $1 FOR UPDATE;
    -- assert host = actor, status = 'PUBLISHED', before join close, accepted_count < spots_needed
    SELECT * FROM participations WHERE id = $2 FOR UPDATE;
    -- assert status = 'PENDING'
    UPDATE participations SET status = 'ACCEPTED', decided_by = $actor, decided_at = now() WHERE id = $2;
    UPDATE activities SET accepted_count = accepted_count + 1 WHERE id = $1;
    INSERT INTO participation_events (...);
    INSERT INTO notifications (...);
  COMMIT;
  ```
- **Join request:** Lock activity row `FOR UPDATE`, verify `PUBLISHED`, not host, before join close, `accepted_count < spots_needed`, upsert `participations` on `(activity_id, user_id)` (checking max 3 requests per activity), insert `participation_events` and host `notifications`.
