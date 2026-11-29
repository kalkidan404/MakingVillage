# Database Design

PostgreSQL (Supabase) with **PostGIS**, `pg_trgm` and `citext`. Prisma ORM **7.x, pinned**.

> **Version warning (checked 28 Nov 2026):** `npm install prisma` currently installs the Prisma 8 release candidate, whose CLI does not read `schema.prisma`. Pin `prisma@^7` and `@prisma/client@^7`. Prisma 7 has no native PostGIS type: geography columns are declared `Unsupported("geography(Point,4326)")`, created and indexed in hand-edited SQL migrations, and read/written only through parameterised `$queryRaw` / `$executeRaw` in two repository files.

## 1. Conventions
- Primary keys: UUIDv7 (time-ordered). Timestamps `timestamptz` in UTC: `created_at`, `updated_at`. Soft delete only where stated (`deleted_at`).
- All application tables live in a **private schema `app`**, not exposed through Supabase's auto-generated Data API. Also disable the Data API and enable RLS with no policies as defence in depth. The backend is the only database client.
- Enums are PostgreSQL enums.

## 2. Entity relationships
```mermaid
erDiagram
  users ||--|| profiles : has
  users ||--|| user_settings : has
  users ||--o{ sessions : has
  users ||--o{ push_subscriptions : registers
  users ||--o{ notifications : receives
  users ||--o{ category_subscriptions : follows_topic
  users ||--o{ activities : hosts
  categories ||--o{ activities : classifies
  activities ||--|| activity_private_locations : hides
  activities ||--o{ participations : has
  users ||--o{ participations : makes
  participations ||--o{ participation_events : logs
  activities ||--o| conversations : has
  conversations ||--o{ messages : contains
  conversations ||--o{ conversation_members : read_state
  activities ||--o| memories : has
  activities ||--o{ posts : context_of
  users ||--o{ posts : authors
  posts ||--o{ media_assets : contains
  posts ||--o{ comments : has
  posts ||--o{ likes : has
  posts ||--o{ post_tags : has
  users ||--o{ follows : follows
  users ||--o{ blocks : blocks
  users ||--o{ reports : files
  reports }o--o| moderation_cases : grouped_in
  moderation_cases ||--o{ moderation_actions : records
```

## 3. Tables
Notation: `PK`, `FK→`, `U` unique, `?` nullable.

### Identity
**users** — `id PK`, `email citext U?` (null after anonymisation), `password_hash?`, `account_type (ONE_TIME|MEMBER)`, `role (USER|MODERATOR|ADMIN)`, `status (PENDING_VERIFICATION|ACTIVE|SUSPENDED|BANNED|DELETION_PENDING|ANONYMISED)`, `email_verified_at?`, `date_of_birth date?`, `suspended_until?`, `deletion_requested_at?`, `expires_at?` (one-time), `terms_accepted_at`, `token_version int`.
Index: `(account_type, expires_at)`, `(status, deletion_requested_at)`.

**profiles** — `user_id PK FK→users`, `display_name`, `username citext U?`, `bio?`, `avatar_media_id? FK→media_assets`, `gender?`, `gender_self_text?`, `gender_visibility (PRIVATE|ON_PROFILE)`.

**user_settings** — `user_id PK`, `theme`, `home_point geography?`, `home_label?`, `radius_km int default 10`, `nearby_enabled bool default false`, `nearby_all_categories bool`, `quiet_start time`, `quiet_end time`, `timezone`, `push_prefs jsonb` (per notification group booleans, schema validated), `email_activity_updates bool`, `follow_approval bool default true`, `default_post_visibility`, `allow_tags bool default true`, `mention_policy (EVERYONE|FOLLOWING|NOBODY)`.
Index: **GiST** `(home_point)` partial `WHERE nearby_enabled`.

**category_subscriptions** — PK `(user_id, category_id)`.

**sessions** — `id PK`, `user_id FK`, `family_id`, `refresh_token_hash U`, `expires_at`, `rotated_at?`, `revoked_at?`, `user_agent?`, `ip_hash?`, `last_used_at`. Index `(user_id)`, `(family_id)`.

**auth_codes** — `id`, `user_id? FK`, `email_hash`, `purpose (VERIFY|LOGIN|RESET|REAUTH|STAFF_2FA|AGE_BLOCK)`, `code_hash`, `attempts`, `expires_at`, `consumed_at?`, `flow_token_hash?` (matches the `mv_pending` cookie), `pending jsonb?` (unverified password hash and profile fields, applied only on verification). Index `(email_hash, purpose)`.

### Activities
**categories** — `id`, `slug U`, `name`, `icon_key`, `status (APPROVED|PENDING|REJECTED)`, `created_by? FK`, `merged_into_id? FK`.

**activities** — `id`, `host_id FK`, `category_id FK`, `title`, `description`, `requirements?`, `start_at`, `end_at`, `timezone`, `area_label`, `public_point geography NOT NULL`, `existing_count`, `spots_needed`, `accepted_count default 0`, `host_gender?`, `preferred_gender?`, `join_paused bool`, `allow_late_join bool`, `cover_media_id? FK`, `status (PUBLISHED|COMPLETED|CANCELLED|REMOVED)`, `cancel_reason?`, `cancelled_at?`, `material_updated_at?`, `moderation_state (CLEAR|HELD|REMOVED)`, `search_vector tsvector` (generated), `version int`.
Constraints: `CHECK (accepted_count >= 0 AND accepted_count <= spots_needed)`, `CHECK (spots_needed BETWEEN 1 AND 50)`, `CHECK (existing_count BETWEEN 1 AND 50)`, `CHECK (end_at > start_at)`.
Indexes: **GiST** `(public_point) WHERE status='PUBLISHED'`; `(status, start_at, id)`; `(host_id, start_at)`; `(category_id, start_at)`; GIN `(search_vector)`; GIN trigram `(title)`.

**activity_private_locations** — `activity_id PK FK ON DELETE CASCADE`, `exact_point geography`, `address?`, `instructions?`.
*Why a separate table:* a default query on `activities` can never leak exact location; only one repository function reads this table and it requires a viewer context.

### Participation
**participations** — `id`, `activity_id FK`, `user_id FK`, `status`, `note?`, `request_count int`, `decided_by?`, `decided_at?`, `removal_reason?`.
**`UNIQUE (activity_id, user_id)`** prevents duplicates. Indexes `(activity_id, status)`, `(user_id, status)`.
*Why one table instead of `join_requests` + `activity_participants`:* a single row is a single state machine, so the two can never disagree. History goes to **participation_events** `(id, participation_id FK, from_status?, to_status, actor_id?, created_at)`.

### Messaging
**conversations** — `id`, `activity_id U FK`, `state (OPEN|READ_ONLY|PURGED)`, `read_only_at?`, `purge_at?`, `last_seq bigint`.
**conversation_members** — PK `(conversation_id, user_id)`, `last_read_seq`, `muted bool`. Holds read state only; **authorisation always comes from `participations`/host**.
**messages** — `id`, `conversation_id FK`, `seq bigint`, `sender_id? FK`, `kind (TEXT|SYSTEM)`, `body?`, `client_id uuid`, `deleted_at?`, `moderation_state`. `UNIQUE (conversation_id, seq)`, `UNIQUE (conversation_id, sender_id, client_id)` (idempotent retry).

### Notifications
**notifications** — `id`, `user_id FK`, `type`, `actor_id?`, `activity_id?`, `post_id?`, `comment_id?`, `data jsonb`, `group_key?`, `count int default 1`, `read_at?`. Index `(user_id, created_at desc)`, partial `(user_id) WHERE read_at IS NULL`; `UNIQUE (user_id, group_key) WHERE read_at IS NULL`.
**push_subscriptions** — `id`, `user_id FK`, `session_id FK ON DELETE CASCADE`, `endpoint U`, `p256dh`, `auth`, `failed_count`, `last_success_at?`.
**nearby_deliveries** — PK `(user_id, activity_id)`, `created_at`. Enforces once-per-activity and the daily cap.

### Moments
**posts** — `id`, `author_id FK`, `activity_id? FK` (nullable in the schema, **required by service rule** so broader posting needs no migration), `context (ACTIVITY|GENERAL)` default ACTIVITY, `type (PHOTO|VIDEO)`, `caption?`, `visibility`, `public_consent_at?`, `comments_enabled`, `in_memory bool default true`, `status (PROCESSING|HELD|PUBLISHED|FAILED|REMOVED)`, `published_at?`, `visible_widely_at` (activity end + 2 h), `alt_texts jsonb?`, `like_count`, `comment_count`, `deleted_at?`.
Indexes: `(published_at desc, id) WHERE status='PUBLISHED' AND deleted_at IS NULL AND visibility='PUBLIC'`; `(author_id, published_at desc)`; `(activity_id, published_at)`.
When `end_at` changes, `visible_widely_at` is updated in the same transaction.

**media_assets** — `id`, `owner_id FK`, `kind (IMAGE|VIDEO)`, `purpose (AVATAR|ACTIVITY_COVER|POST)`, `post_id? FK`, `position?`, `provider (SUPABASE|BUNNY)`, `provider_ref`, `status (PENDING_UPLOAD|UPLOADED|PROCESSING|READY|HELD|REJECTED|FAILED|DELETED)`, `mime`, `bytes`, `width?`, `height?`, `duration_ms?`, `variants jsonb`, `blur_hash?`, `moderation_result jsonb?`, `attached_at?`, `purge_after?`. Indexes `(post_id, position)`, `(status, created_at)`, `U (provider, provider_ref)`.
*Photos and videos are one table* because ownership, lifecycle, moderation and deletion are identical.

**memories** — `activity_id PK FK`, `visibility_cap (PUBLIC|PARTICIPANTS)`, `contributions_closed_at?`, `cover_post_id?`.
**Contributions have no table:** a contribution is a post with `activity_id` and `in_memory=true`, so ownership and privacy follow the author automatically.

**comments** — `id`, `post_id FK`, `author_id FK`, `parent_id? FK` (parent must be top-level on same post), `body`, `deleted_at?`, `moderation_state`. Index `(post_id, parent_id, created_at, id)`.
**likes** — **PK `(post_id, user_id)`**, `created_at`. Index `(user_id, created_at)`.
**follows** — **PK `(follower_id, followee_id)`**, `status (PENDING|ACTIVE)`, `CHECK (follower_id <> followee_id)`. Index `(followee_id, status)`.
**post_tags** — PK `(post_id, user_id)`, `status (PENDING|APPROVED|DECLINED)`, `tagged_by`.
**mentions** — `id`, `post_id FK`, `comment_id? FK`, `user_id FK`; unique per (post, comment, user).

### Safety
**blocks** — PK `(blocker_id, blocked_id)`, index `(blocked_id)`, no self-block.
**reports** — `id`, `reporter_id FK`, `target_type (USER|ACTIVITY|MESSAGE|POST|COMMENT|CATEGORY)`, `target_id`, `target_owner_id`, `reason`, `detail?`, `snapshot jsonb` (evidence at time of report), `case_id? FK`. Partial unique `(reporter_id, target_type, target_id)` while case open.
**moderation_cases** — `id`, `target_type`, `target_id`, `priority`, `status (OPEN|ACTIONED|DISMISSED)`, `source (REPORT|AUTOMATED)`, `assigned_to?`, `due_at`. `U (target_type,target_id) WHERE status='OPEN'`.
**moderation_actions** — `id`, `case_id FK`, `actor_id`, `action`, `reason`, `expires_at?`, `created_at`. Append-only.

### Operations
**security_events** — `id`, `user_id?`, `event`, `ip_hash`, `meta jsonb` (includes moderator access to private locations).
**outbox_events** — `id`, `type`, `payload jsonb`, `created_at`, `processed_at?`, `attempts`. Written in the same transaction as the change; drained by the worker.
**rate_limits** and the `pgboss` schema are managed by their libraries.
**idempotency_keys** — PK `(user_id, key)`, `route`, `request_hash`, `response jsonb`, `expires_at`.
**data_exports** — `id`, `user_id`, `status`, `storage_ref?`, `expires_at`.

## 4. Critical transactions
**Accept request**
```
BEGIN;
  SELECT ... FROM app.activities WHERE id=$1 FOR UPDATE;
  assert host = actor, status = PUBLISHED, before join close, accepted_count < spots_needed;
  SELECT ... FROM app.participations WHERE id=$2 FOR UPDATE;  assert PENDING; assert no block;
  UPDATE participations SET status='ACCEPTED' ...;
  UPDATE activities SET accepted_count = accepted_count + 1 ...;
  INSERT participation_events; upsert conversation + member; INSERT outbox_events;
COMMIT;
```
Lock order is always **activity, then participation**. Leave, remove, capacity edit and cancel use the same lock. READ COMMITTED with row locks is sufficient; retry once on deadlock.

**Join request:** lock activity, check state and capacity, upsert on the unique key.
**Like/follow:** insert `ON CONFLICT DO NOTHING`; adjust counters only if a row changed.
**Message send:** `UPDATE conversations SET last_seq = last_seq+1 RETURNING` then insert, in one transaction.

## 5. Nearby discovery query
```sql
SELECT a.id, ST_Distance(a.public_point, $center) AS d
FROM app.activities a
WHERE a.status='PUBLISHED' AND a.moderation_state='CLEAR'
  AND a.end_at > now()
  AND ST_DWithin(a.public_point, $center, $radius_m)
  AND NOT EXISTS (SELECT 1 FROM app.blocks b WHERE (b.blocker_id=$viewer AND b.blocked_id=a.host_id)
                                              OR (b.blocked_id=$viewer AND b.blocker_id=a.host_id))
ORDER BY a.start_at, a.id LIMIT $n;
```
Keyset cursor on `(start_at,id)`, or `(d,id)` for nearest. `ST_DWithin` on `geography` uses the GiST index and metres.

## 6. Visibility query rule
One SQL fragment (`visiblePostsWhere(viewer)`) implements BR-MOM-08 and is used by every post, comment, like, memory, profile and feed query. No other code decides visibility.

## 7. Deletion behaviour
| Event | Effect |
|---|---|
| User anonymised | Keep `users` row (status ANONYMISED, PII nulled) so foreign keys hold; delete sessions, push, settings, follows, likes, tags, blocks made by them, posts, comments, media; message `sender_id` kept, rendered "Deleted member". |
| Activity completed/cancelled | Row kept. Exact location deleted 30 days after end or cancel unless a case is open. |
| Activity removed by moderator | `status=REMOVED`; posts linked to it become effective PRIVATE. |
| Post deleted | `deleted_at` set, immediately invisible; purge job removes files then rows within 7 days. |
| Block | Delete follows both ways and tags; expire pending participations (same transaction). |

## 8. Migrations and seeds
Prisma Migrate, forward-only. The first migration creates extensions and the `app` schema. Seeds: categories, local test users, geographic fixtures. Never run `db push` against shared environments.
