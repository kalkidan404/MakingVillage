# API Specification

Base URL `/api/v1` (share pages and webhooks included). JSON over HTTPS. Request and response schemas are defined once with **Zod** in `packages/shared` and used by both apps; unknown body fields are rejected.

## Conventions
- **Auth:** `none`; `optional` (works signed out, personalised when signed in); `user` (valid access cookie). Verified email is required for every write (BR-AUTH-02). Suspended or banned users get `403 ACCOUNT_RESTRICTED` except on `/me`, export and delete.
- **CSRF:** every non-GET request must have an allowed `Origin` and an `X-MV-CSRF` header equal to the value of the host-only `mv_csrf` cookie on the API. The web app gets that value from the response body of EP-AUTH-16 (it never reads the cookie), keeps it in memory and refetches once on `403 CSRF`. This also covers signed-out writes such as registration. The webhook is exempt and uses provider authentication.
- **Success:** the object itself, or `Page<T> = {items:T[], nextCursor:string|null}`. Cursors are opaque.
- **Error envelope:** `{error:{code,message,fields?:[{path,message}],requestId}}`.
- **Common errors on every endpoint** (not repeated below): `400 BAD_REQUEST`, `401 UNAUTHENTICATED`, `403 CSRF`, `422 VALIDATION`, `429 RATE_LIMITED` (with `Retry-After`), `500 INTERNAL`.
- **Hidden resources:** if the viewer may not know a resource exists (blocked, private post), return `404`.
- **Idempotency:** `Idempotency-Key` header accepted where listed; results kept 24 h.
- **Limits:** JSON bodies ≤100 KB. Rate limits are in `AUTHENTICATION_AND_SECURITY.md`.

## Shared shapes
- `Me {id, email, accountType, role, status, profile, unread:{notifications,messages}}`
- `UserCard {id, displayName, username?, avatarUrl?}`
- `Category {id, slug, name, iconKey, status}`
- `Participation {id, activityId, userId, status, note?, createdAt, decidedAt?}`
- `Notification {id, type, actor?, activityId?, postId?, data, count, readAt?, createdAt}`
- `Message {id, seq, sender?, kind, body?, deleted, createdAt}`
- `Comment {id, author, body, parentId?, replyCount, deleted, createdAt}`

## Response schemas
`?` means optional or nullable. Times are ISO 8601 UTC. IDs are UUIDs. `Point = {lat,lng}`. None of these ever carries an exact meeting location except `PrivateLocation`.

| Shape | Fields |
|---|---|
| `Profile` | `userId, displayName, username?, bio?, avatarUrl?, gender?, genderSelfText?, genderVisibility` |
| `PublicProfile` | `id, displayName, username, bio?, avatarUrl?, gender?` (only if shared), `memberSince` (month), `completedCount, followState: NONE\|PENDING\|ACTIVE\|SELF, canFollow, upcomingHosted: ActivityCard[]` |
| `Settings` | `theme, homeArea?: {label,point}, radiusKm, nearbyEnabled, allCategories, categoryIds[], quietStart, quietEnd, timezone, pushPrefs, emailActivityUpdates, followApproval, defaultPostVisibility, allowTags, mentionPolicy` |
| `ActivityCard` | `id, title, category, startAt, endAt, timezone, areaLabel, publicPoint, distanceKmRounded?, spotsLeft, coverUrl?, host: UserCard, preferredGender?, state` |
| `ActivityDetail` | `ActivityCard` plus `description, requirements?, existingCount, spotsNeeded, hostGender?, allowLateJoin, joinPaused, cancelReason?, materialUpdatedAt?, version` (host only), `viewer: {role, participationId?, participationStatus?, canJoin, reasonCode?}` |
| `PrivateLocation` | `lat, lng, address?, instructions?` |
| `Applicant` | `UserCard` plus `bio?, gender?, memberSince, completedCount` |
| `ActivityRef` | `id, title, category, areaLabel, date, isUpcoming` |
| `MediaItem` | `id, kind, url?, variants?: {w320,w720,w1440}, posterUrl?, width, height, durationMs?, blurHash?, altText?` |
| `PostCard` | `id, type, thumbnailUrl, activityId, publishedAt?, status` (status for the owner only) |
| `Post` | `id, author: UserCard, activity?: ActivityRef, type, caption?, media: MediaItem[], likeCount, commentCount, commentsEnabled, publishedAt?, status, taggedUsers: UserCard[]` (approved only), `viewer: {liked, canComment, isOwner}`; owner only: `visibility, effectiveVisibility, inMemory` |
| `Memory` | `activity: ActivityRef, visibilityCap?` (host only), `contributionsOpen, contributionsCloseAt, canContribute, coverPostId?, contributors: UserCard[], posts: Page<Post>` |
| `Conversation` | `id, activity: ActivityRef, state, lastMessage?: Message, unread, muted` |
| `Case` | `id, targetType, targetId, priority, status, source, reportCount, reasons[], dueAt, assignedTo?, createdAt` |
| `ModerationAction` | `id, caseId, actor: UserCard, action, reason, expiresAt?, createdAt` |

Photo alt text: EP-MOM-01 and EP-MOM-03 also accept `altTexts?: {mediaId: string ≤200}`.

## Real-time events (Socket.IO, namespace `/`)
Handshake is authenticated with the access cookie and an Origin check. The server alone assigns rooms: `user:{id}` and `conv:{id}`; clients cannot join arbitrary rooms. Messages are **sent via REST** (MSG-03); sockets only deliver.

| Event (server → client) | Payload | Room |
|---|---|---|
| `message:new` / `message:deleted` | Message / {id,conversationId} | members' `user` rooms after an authorisation check |
| `notification:new` | Notification + unread count | user |
| `participation:changed` | {activityId,status} | user |
| `activity:changed` | {activityId} (client refetches) | involved users |
| `media:status` | {mediaId,postId?,status} | owner |

On reconnect the client refetches with `afterSeq` and the notification list. Delivery over sockets is best-effort; REST is the source of truth.

## Endpoint index


| ID | Method | URL |
|---|---|---|
| EP-AUTH-01 | POST | `/auth/register` |
| EP-AUTH-02 | POST | `/auth/one-time` |
| EP-AUTH-03 | POST | `/auth/verify` |
| EP-AUTH-04 | POST | `/auth/login` |
| EP-AUTH-05 | POST | `/auth/logout` |
| EP-AUTH-06 | POST | `/auth/refresh` |
| EP-AUTH-07 | POST | `/auth/password/forgot` |
| EP-AUTH-08 | POST | `/auth/password/reset` |
| EP-AUTH-09 | POST | `/auth/code` |
| EP-AUTH-10 | POST | `/auth/upgrade` |
| EP-AUTH-11 | GET | `/auth/sessions` |
| EP-AUTH-12 | DELETE | `/auth/sessions/:id` |
| EP-AUTH-13 | POST | `/me/export` |
| EP-AUTH-14 | DELETE | `/me` |
| EP-AUTH-15 | GET | `/me/export` |
| EP-AUTH-16 | GET | `/auth/csrf` |
| EP-AUTH-17 | POST | `/auth/password/change` |
| EP-AUTH-18 | POST | `/auth/reauth-code` |
| EP-PROF-01 | GET | `/me` |
| EP-PROF-02 | PATCH | `/me/profile` |
| EP-PROF-03 | GET | `/users/:username` |
| EP-PROF-04 | GET | `/users/:username/posts` |
| EP-PROF-05 | GET | `/me/settings` |
| EP-PROF-06 | PATCH | `/me/settings` |
| EP-PROF-07 | PUT | `/me/settings/home-area` |
| EP-CAT-01 | GET | `/categories` |
| EP-LOC-01 | GET | `/geo/search` |
| EP-LOC-02 | GET | `/geo/reverse` |
| EP-ACT-01 | POST | `/activities` |
| EP-ACT-02 | GET | `/activities/:id/manage` |
| EP-ACT-03 | GET | `/activities/:id` |
| EP-ACT-04 | PATCH | `/activities/:id` |
| EP-ACT-05 | POST | `/activities/:id/cancel` |
| EP-ACT-06 | GET | `/activities/:id/private-location` |
| EP-ACT-07 | GET | `/search/activities` |
| EP-DISC-01 | GET | `/activities` |
| EP-JOIN-01 | POST | `/activities/:id/join-requests` |
| EP-JOIN-02 | POST | `/participations/:id/withdraw` |
| EP-JOIN-03 | GET | `/activities/:id/join-requests` |
| EP-JOIN-04 | POST | `/participations/:id/accept` |
| EP-JOIN-05 | POST | `/participations/:id/reject` |
| EP-JOIN-06 | POST | `/participations/:id/remove` |
| EP-JOIN-07 | POST | `/participations/:id/leave` |
| EP-JOIN-08 | GET | `/me/activities` |
| EP-JOIN-09 | GET | `/activities/:id/participants` |
| EP-NOTIF-01 | GET | `/notifications` |
| EP-NOTIF-02 | POST | `/notifications/read` |
| EP-NOTIF-03 | GET | `/push/public-key` |
| EP-NOTIF-04 | PUT | `/me/conversations/:id/mute` |
| EP-NOTIF-05 | POST | `/push/subscriptions` |
| EP-NOTIF-06 | DELETE | `/push/subscriptions` |
| EP-MSG-01 | GET | `/conversations` |
| EP-MSG-02 | GET | `/conversations/:id/messages` |
| EP-MSG-03 | POST | `/conversations/:id/messages` |
| EP-MSG-04 | POST | `/conversations/:id/read` |
| EP-MSG-05 | DELETE | `/messages/:id` |
| EP-SAFE-01 | POST | `/reports` |
| EP-SAFE-02 | PUT | `/blocks/:userId` |
| EP-SAFE-03 | DELETE | `/blocks/:userId` |
| EP-SAFE-04 | GET | `/blocks` |
| EP-MEDIA-01 | POST | `/media/uploads` |
| EP-MEDIA-02 | POST | `/media/:id/complete` |
| EP-MEDIA-03 | GET | `/media/:id` |
| EP-MEDIA-04 | DELETE | `/media/:id` |
| EP-MEDIA-05 | POST | `/webhooks/video` |
| EP-MOM-01 | POST | `/posts` |
| EP-MOM-02 | GET | `/posts/:id` |
| EP-MOM-03 | PATCH | `/posts/:id` |
| EP-MOM-04 | DELETE | `/posts/:id` |
| EP-MOM-05 | GET | `/moments/feed` |
| EP-MOM-06 | GET | `/moments/videos` |
| EP-MOM-07 | GET | `/posts/:id/playback` |
| EP-MOM-08 | PUT | `/posts/:id/like` |
| EP-MOM-09 | DELETE | `/posts/:id/like` |
| EP-MOM-10 | GET | `/posts/:id/comments` |
| EP-MOM-11 | POST | `/posts/:id/comments` |
| EP-MOM-12 | DELETE | `/comments/:id` |
| EP-MOM-13 | GET | `/me/tags` |
| EP-MOM-14 | PUT | `/posts/:id/tags/me` |
| EP-MOM-15 | POST | `/posts/:id/tags` |
| EP-SOC-01 | PUT | `/users/:id/follow` |
| EP-SOC-02 | DELETE | `/users/:id/follow` |
| EP-SOC-03 | GET | `/me/follow-requests` |
| EP-SOC-04 | POST | `/me/follow-requests/:userId` |
| EP-SOC-05 | GET | `/me/connections` |
| EP-SOC-06 | DELETE | `/me/followers/:userId` |
| EP-MEM-01 | GET | `/activities/:id/memory` |
| EP-MEM-02 | PATCH | `/activities/:id/memory` |
| EP-MEM-03 | DELETE | `/activities/:id/memory/posts/:postId` |
| EP-ADM-01 | GET | `/admin/cases` |
| EP-ADM-02 | GET | `/admin/cases/:id` |
| EP-ADM-03 | POST | `/admin/cases/:id/actions` |
| EP-ADM-04 | PATCH | `/admin/categories/:id` |
| EP-ADM-05 | GET | `/admin/audit` |
| EP-SYS-01 | GET | `/health` |
| EP-SYS-02 | GET | `/share/activities/:id` |
| EP-SYS-03 | GET | `/share/posts/:id` |

## Authentication

### EP-AUTH-01 · POST `/auth/register`
- **Authentication:** none
- **Authorization:** —
- **Parameters:** —
- **Body:** `{email,password,displayName,username,dateOfBirth,acceptTerms,challengeToken}`
- **Response:** 202 {status:"verification_sent"}; sets a 10-minute `mv_pending` cookie that binds the code to this browser
- **Validation:** BR-AUTH-01,02,07; BR-PROF-01; same response if email exists (owner is emailed)
- **Errors:** 422 UNDER_AGE, VALIDATION; 409 USERNAME_TAKEN; 429 (plus common errors)

### EP-AUTH-02 · POST `/auth/one-time`
- **Authentication:** none
- **Authorization:** —
- **Parameters:** —
- **Body:** `{email,displayName,dateOfBirth,acceptTerms,challengeToken}`
- **Response:** 202 {status:"verification_sent"}; sets `mv_pending`
- **Validation:** BR-AUTH-01,03,09,10; an existing member or staff email receives an account-exists notice and **no code**; response is identical
- **Errors:** 422 UNDER_AGE; 429 (plus common errors)

### EP-AUTH-03 · POST `/auth/verify`
- **Authentication:** none
- **Authorization:** holder of the code **and** the matching `mv_pending` cookie
- **Parameters:** —
- **Body:** `{email,code}`
- **Response:** 200 {user:Me} + sets cookies
- **Validation:** 6 digits; 10 min; 5 attempts; BR-AUTH-09,10. A staff second-factor code is accepted only after a successful password step in the same browser
- **Errors:** 400 CODE_INVALID, CODE_EXPIRED; 429 (plus common errors)

### EP-AUTH-04 · POST `/auth/login`
- **Authentication:** none
- **Authorization:** —
- **Parameters:** —
- **Body:** `{email,password}`
- **Response:** 200 {user:Me} + cookies; staff instead get 202 {status:"code_required"} plus `mv_pending`, and finish with EP-AUTH-03. Suspended and banned users get a restricted session (BR-SAFE-06)
- **Validation:** constant-time; progressive delay
- **Errors:** 401 BAD_CREDENTIALS; 403 EMAIL_UNVERIFIED; 429 (plus common errors)

### EP-AUTH-05 · POST `/auth/logout`
- **Authentication:** refresh cookie
- **Authorization:** own session
- **Parameters:** —
- **Body:** —
- **Response:** 204, clears cookies, drops that session's push subscription
- **Validation:** —
- **Errors:** — (plus common errors)

### EP-AUTH-06 · POST `/auth/refresh`
- **Authentication:** refresh cookie
- **Authorization:** own session
- **Parameters:** —
- **Body:** —
- **Response:** 204 + rotated cookies
- **Validation:** rotation with reuse detection (10 s grace)
- **Errors:** 401 SESSION_EXPIRED, TOKEN_REUSED (plus common errors)

### EP-AUTH-07 · POST `/auth/password/forgot`
- **Authentication:** none
- **Authorization:** —
- **Parameters:** —
- **Body:** `{email,challengeToken}`
- **Response:** 202 always
- **Validation:** —
- **Errors:** 429 (plus common errors)

### EP-AUTH-08 · POST `/auth/password/reset`
- **Authentication:** none
- **Authorization:** reset token
- **Parameters:** —
- **Body:** `{token,newPassword}`
- **Response:** 204; revokes all sessions
- **Validation:** single use; 30 min; BR-AUTH-07
- **Errors:** 400 TOKEN_INVALID (plus common errors)

### EP-AUTH-09 · POST `/auth/code`
- **Authentication:** none
- **Authorization:** —
- **Parameters:** —
- **Body:** `{email,challengeToken}`
- **Response:** 202 always; sets `mv_pending`
- **Validation:** BR-AUTH-09: sends a code only to one-time accounts and pending (unverified) registrations
- **Errors:** 429 (plus common errors)

### EP-AUTH-10 · POST `/auth/upgrade`
- **Authentication:** user
- **Authorization:** ONE_TIME only
- **Parameters:** —
- **Body:** `{password,username}`
- **Response:** 200 {user:Me}
- **Validation:** BR-AUTH-06,07
- **Errors:** 409 USERNAME_TAKEN, ALREADY_MEMBER (plus common errors)

### EP-AUTH-11 · GET `/auth/sessions`
- **Authentication:** user
- **Authorization:** own
- **Parameters:** —
- **Body:** —
- **Response:** 200 {items:[{id,userAgent,lastUsedAt,current}]}
- **Validation:** —
- **Errors:** 401 (plus common errors)

### EP-AUTH-12 · DELETE `/auth/sessions/:id`
- **Authentication:** user
- **Authorization:** own
- **Parameters:** id
- **Body:** —
- **Response:** 204
- **Validation:** —
- **Errors:** 404 (plus common errors)

### EP-AUTH-13 · POST `/me/export`
- **Authentication:** user
- **Authorization:** own
- **Parameters:** —
- **Body:** —
- **Response:** 202 {exportId}
- **Validation:** 1 per 24 h
- **Errors:** 429 (plus common errors)

### EP-AUTH-14 · DELETE `/me`
- **Authentication:** user (password or fresh code)
- **Authorization:** own; members send `password`, one-time users send a `code` from EP-AUTH-18
- **Parameters:** —
- **Body:** `{password|code}`
- **Response:** 202 {deletesAt}
- **Validation:** BR-AUTH-08
- **Errors:** 401 REAUTH_REQUIRED (plus common errors)

### EP-AUTH-15 · GET `/me/export`
- **Authentication:** user
- **Authorization:** own
- **Parameters:** —
- **Body:** —
- **Response:** 200 {status,downloadUrl?,expiresAt?}
- **Validation:** link short-lived
- **Errors:** 404 NO_EXPORT (plus common errors)

### EP-AUTH-16 · GET `/auth/csrf`
- **Authentication:** none
- **Authorization:** —
- **Parameters:** —
- **Body:** —
- **Response:** 200 {csrfToken}; sets host-only `mv_csrf` cookie; `Cache-Control: no-store`
- **Validation:** CORS allow-list only
- **Errors:** 429 (plus common errors)

### EP-AUTH-17 · POST `/auth/password/change`
- **Authentication:** user
- **Authorization:** member; own
- **Parameters:** —
- **Body:** `{currentPassword,newPassword}`
- **Response:** 204; revokes all other sessions
- **Validation:** BR-AUTH-07,11
- **Errors:** 401 BAD_CREDENTIALS; 403 MEMBERS_ONLY; 422 (plus common errors)

### EP-AUTH-18 · POST `/auth/reauth-code`
- **Authentication:** user
- **Authorization:** ONE_TIME; own
- **Parameters:** —
- **Body:** —
- **Response:** 202; emails a re-authentication code valid for account deletion only
- **Validation:** 10 min; 5 attempts
- **Errors:** 403; 429 (plus common errors)

## Profiles and preferences

### EP-PROF-01 · GET `/me`
- **Authentication:** user
- **Authorization:** own
- **Parameters:** —
- **Body:** —
- **Response:** 200 Me {id,accountType,status,profile,settingsSummary,unreadCounts}
- **Validation:** —
- **Errors:** 401 (plus common errors)

### EP-PROF-02 · PATCH `/me/profile`
- **Authentication:** user
- **Authorization:** own; avatar/username members only
- **Parameters:** —
- **Body:** `{displayName?,username?,bio?,gender?,genderSelfText?,genderVisibility?,avatarMediaId?}`
- **Response:** 200 Profile
- **Validation:** BR-PROF-01,02; media owned and READY
- **Errors:** 409, 422, 403 MEMBERS_ONLY (plus common errors)

### EP-PROF-03 · GET `/users/:username`
- **Authentication:** optional
- **Authorization:** hidden if blocked or banned
- **Parameters:** username
- **Body:** —
- **Response:** 200 PublicProfile {…,followState,completedCount,upcomingHosted[]}
- **Validation:** BR-PROF-05; no counts of followers
- **Errors:** 404 (plus common errors)

### EP-PROF-04 · GET `/users/:username/posts`
- **Authentication:** optional
- **Authorization:** visibility filter
- **Parameters:** cursor,limit,type
- **Body:** —
- **Response:** 200 Page<PostCard>
- **Validation:** limit ≤30
- **Errors:** 404 (plus common errors)

### EP-PROF-05 · GET `/me/settings`
- **Authentication:** user
- **Authorization:** own
- **Parameters:** —
- **Body:** —
- **Response:** 200 Settings (homePoint returned as snapped lat/lng)
- **Validation:** —
- **Errors:** 401 (plus common errors)

### EP-PROF-06 · PATCH `/me/settings`
- **Authentication:** user
- **Authorization:** own; one-time limited to theme and email
- **Parameters:** —
- **Body:** `partial Settings {theme,radiusKm,nearbyEnabled,categoryIds,allCategories,quietStart,quietEnd,timezone,pushPrefs,emailActivityUpdates,followApproval,defaultPostVisibility,allowTags,mentionPolicy}`
- **Response:** 200 Settings
- **Validation:** BR-LOC-06; nearby requires home area (BR-NOTIF-01)
- **Errors:** 403 MEMBERS_ONLY; 422 HOME_AREA_REQUIRED (plus common errors)

### EP-PROF-07 · PUT `/me/settings/home-area`
- **Authentication:** user
- **Authorization:** member; own
- **Parameters:** —
- **Body:** `{lat,lng,label} or null to delete`
- **Response:** 200 {label,lat,lng} snapped
- **Validation:** valid coordinates; BR-LOC-05
- **Errors:** 403, 422 (plus common errors)

## Categories and location

### EP-CAT-01 · GET `/categories`
- **Authentication:** none
- **Authorization:** approved only (+ own pending)
- **Parameters:** q
- **Body:** —
- **Response:** 200 {items:[Category]}
- **Validation:** q ≤30
- **Errors:** — (plus common errors)

### EP-LOC-01 · GET `/geo/search`
- **Authentication:** optional
- **Authorization:** rate limited proxy
- **Parameters:** q,near?
- **Body:** —
- **Response:** 200 {items:[{label,lat,lng}]}
- **Validation:** q 3–120; query not logged
- **Errors:** 429; 502 GEO_UNAVAILABLE (plus common errors)

### EP-LOC-02 · GET `/geo/reverse`
- **Authentication:** user
- **Authorization:** rate limited proxy
- **Parameters:** lat,lng
- **Body:** —
- **Response:** 200 {areaLabel,address}
- **Validation:** valid coordinates
- **Errors:** 429, 502 (plus common errors)

## Activities and discovery

### EP-ACT-01 · POST `/activities`
- **Authentication:** user
- **Authorization:** verified ACTIVE member
- **Parameters:** header Idempotency-Key
- **Body:** `{title,description,categoryId|newCategoryName,startAt,endAt?,timezone,areaLabel,exactLocation:{lat,lng,address?,instructions?},existingCount,spotsNeeded,hostGender?,preferredGender?,requirements?,coverMediaId?,allowLateJoin?}`
- **Response:** 201 ActivityDetail
- **Validation:** BR-ACT-01..04,10,12; BR-LOC-02,04; text screened
- **Errors:** 403 MEMBERS_ONLY; 409 LIMIT_REACHED; 422 (plus common errors)

### EP-ACT-02 · GET `/activities/:id/manage`
- **Authentication:** user
- **Authorization:** host only
- **Parameters:** id
- **Body:** —
- **Response:** 200 {activity,privateLocation,pending[],accepted[],counts}
- **Validation:** —
- **Errors:** 403, 404 (plus common errors)

### EP-ACT-03 · GET `/activities/:id`
- **Authentication:** optional
- **Authorization:** 404 if removed or blocked; cancelled/ended visible only to those involved
- **Parameters:** id
- **Body:** —
- **Response:** 200 ActivityDetail {public fields,publicPoint,derivedState,spotsLeft,host,viewer:{role,participationStatus,canJoin,reasonCode}} — never exact location
- **Validation:** BR-LOC-01..03
- **Errors:** 404 (plus common errors)

### EP-ACT-04 · PATCH `/activities/:id`
- **Authentication:** user
- **Authorization:** host; PUBLISHED; before endAt
- **Parameters:** id
- **Body:** `subset of ACT-01 + joinPaused + version`
- **Response:** 200 ActivityDetail {materialChange}
- **Validation:** BR-ACT-07; optimistic version
- **Errors:** 403; 409 INVALID_STATE, VERSION_CONFLICT, CAPACITY_BELOW_ACCEPTED (plus common errors)

### EP-ACT-05 · POST `/activities/:id/cancel`
- **Authentication:** user
- **Authorization:** host
- **Parameters:** id
- **Body:** `{reason?}`
- **Response:** 200 ActivityDetail
- **Validation:** BR-ACT-08; reason ≤300; idempotent
- **Errors:** 403; 409 INVALID_STATE (plus common errors)

### EP-ACT-06 · GET `/activities/:id/private-location`
- **Authentication:** user
- **Authorization:** host, or ACCEPTED within window (BR-LOC-01)
- **Parameters:** id
- **Body:** —
- **Response:** 200 {lat,lng,address,instructions}; Cache-Control: no-store
- **Validation:** checked on every call
- **Errors:** 403 NOT_PARTICIPANT; 404; 410 EXPIRED (plus common errors)

### EP-ACT-07 · GET `/search/activities`
- **Authentication:** optional
- **Authorization:** public fields only
- **Parameters:** q,plus DISC-01 params
- **Body:** —
- **Response:** 200 Page<ActivityCard>
- **Validation:** q 2–80
- **Errors:** 422 (plus common errors)

### EP-DISC-01 · GET `/activities`
- **Authentication:** optional
- **Authorization:** public fields; blocks applied
- **Parameters:** lat?,lng?,radiusKm?,categoryIds?,from?,to?,timeOfDay?,hasSpots?,preferredGender?,sort(soonest|nearest|newest),cursor,limit,view(list|map),bbox?
- **Body:** —
- **Response:** 200 Page<ActivityCard {id,title,category,startAt,areaLabel,publicPoint,distanceKmRounded,spotsLeft,coverUrl,host,preferredGender,state}>
- **Validation:** nearest needs lat/lng; limit ≤50 (map ≤200); BR-LOC-03; coordinates not logged
- **Errors:** 422; 429 (plus common errors)

## Participation

### EP-JOIN-01 · POST `/activities/:id/join-requests`
- **Authentication:** user
- **Authorization:** verified; not host; BR-AUTH-04
- **Parameters:** id
- **Body:** `{note?}`
- **Response:** 201 Participation
- **Validation:** BR-JOIN-01,02,04,05,06
- **Errors:** 409 ALREADY_REQUESTED, ACTIVITY_FULL, JOIN_CLOSED, REQUEST_LIMIT; 404 if blocked (plus common errors)

### EP-JOIN-02 · POST `/participations/:id/withdraw`
- **Authentication:** user
- **Authorization:** own
- **Parameters:** id
- **Body:** —
- **Response:** 200 Participation
- **Validation:** PENDING only
- **Errors:** 403; 409 INVALID_STATE (plus common errors)

### EP-JOIN-03 · GET `/activities/:id/join-requests`
- **Authentication:** user
- **Authorization:** host
- **Parameters:** id,status?,cursor
- **Body:** —
- **Response:** 200 Page<{participation,applicant}>
- **Validation:** BR-JOIN-08
- **Errors:** 403 (plus common errors)

### EP-JOIN-04 · POST `/participations/:id/accept`
- **Authentication:** user
- **Authorization:** host of its activity
- **Parameters:** id
- **Body:** —
- **Response:** 200 {participation,spotsLeft}
- **Validation:** transaction BR-JOIN-03; idempotent if already ACCEPTED
- **Errors:** 403; 409 ACTIVITY_FULL, INVALID_STATE, JOIN_CLOSED (plus common errors)

### EP-JOIN-05 · POST `/participations/:id/reject`
- **Authentication:** user
- **Authorization:** host
- **Parameters:** id
- **Body:** —
- **Response:** 200 Participation
- **Validation:** PENDING only
- **Errors:** 403, 409 (plus common errors)

### EP-JOIN-06 · POST `/participations/:id/remove`
- **Authentication:** user
- **Authorization:** host
- **Parameters:** id
- **Body:** `{reason?}`
- **Response:** 200 Participation
- **Validation:** ACCEPTED; before endAt; reason ≤300 private
- **Errors:** 403, 409 (plus common errors)

### EP-JOIN-07 · POST `/participations/:id/leave`
- **Authentication:** user
- **Authorization:** own
- **Parameters:** id
- **Body:** —
- **Response:** 200 Participation
- **Validation:** ACCEPTED; before endAt
- **Errors:** 403, 409 (plus common errors)

### EP-JOIN-08 · GET `/me/activities`
- **Authentication:** user
- **Authorization:** own
- **Parameters:** tab(upcoming|requests|past),cursor
- **Body:** —
- **Response:** 200 Page<{activity,role,participationStatus,pendingCount?}>
- **Validation:** —
- **Errors:** 422 (plus common errors)

### EP-JOIN-09 · GET `/activities/:id/participants`
- **Authentication:** user
- **Authorization:** host or ACCEPTED
- **Parameters:** id
- **Body:** —
- **Response:** 200 {items:[{userId,displayName,username?,avatarUrl,role}]}
- **Validation:** BR-JOIN-09; blocks applied
- **Errors:** 403 (plus common errors)

## Notifications

### EP-NOTIF-01 · GET `/notifications`
- **Authentication:** user
- **Authorization:** own
- **Parameters:** cursor,limit,unreadOnly?
- **Body:** —
- **Response:** 200 Page<Notification> + unreadCount
- **Validation:** limit ≤50
- **Errors:** 401 (plus common errors)

### EP-NOTIF-02 · POST `/notifications/read`
- **Authentication:** user
- **Authorization:** own
- **Parameters:** —
- **Body:** `{ids?:[],all?:true}`
- **Response:** 204
- **Validation:** ids ≤100
- **Errors:** 422 (plus common errors)

### EP-NOTIF-03 · GET `/push/public-key`
- **Authentication:** none
- **Authorization:** —
- **Parameters:** —
- **Body:** —
- **Response:** 200 {vapidPublicKey}
- **Validation:** —
- **Errors:** — (plus common errors)

### EP-NOTIF-04 · PUT `/me/conversations/:id/mute`
- **Authentication:** user
- **Authorization:** conversation member
- **Parameters:** id
- **Body:** `{muted}`
- **Response:** 204
- **Validation:** —
- **Errors:** 403 (plus common errors)

### EP-NOTIF-05 · POST `/push/subscriptions`
- **Authentication:** user
- **Authorization:** member only
- **Parameters:** —
- **Body:** `{endpoint,keys:{p256dh,auth}}`
- **Response:** 201
- **Validation:** https endpoint on an allow-listed push service host
- **Errors:** 403 MEMBERS_ONLY; 422 (plus common errors)

### EP-NOTIF-06 · DELETE `/push/subscriptions`
- **Authentication:** user
- **Authorization:** own
- **Parameters:** —
- **Body:** `{endpoint}`
- **Response:** 204
- **Validation:** —
- **Errors:** 404 (plus common errors)

## Messaging

### EP-MSG-01 · GET `/conversations`
- **Authentication:** user
- **Authorization:** those where host or ACCEPTED
- **Parameters:** cursor
- **Body:** —
- **Response:** 200 Page<{id,activity,lastMessage,unread,state,muted}>
- **Validation:** —
- **Errors:** 401 (plus common errors)

### EP-MSG-02 · GET `/conversations/:id/messages`
- **Authentication:** user
- **Authorization:** host or ACCEPTED
- **Parameters:** beforeSeq?,afterSeq?,limit
- **Body:** —
- **Response:** 200 {items:[Message],state}
- **Validation:** limit ≤50; BR-MSG-06
- **Errors:** 403, 404, 410 PURGED (plus common errors)

### EP-MSG-03 · POST `/conversations/:id/messages`
- **Authentication:** user
- **Authorization:** host or ACCEPTED; state OPEN
- **Parameters:** id
- **Body:** `{clientId,body}`
- **Response:** 201 Message (200 if duplicate clientId)
- **Validation:** BR-MSG-02; screened
- **Errors:** 403; 409 READ_ONLY; 422; 429 (plus common errors)

### EP-MSG-04 · POST `/conversations/:id/read`
- **Authentication:** user
- **Authorization:** member
- **Parameters:** id
- **Body:** `{seq}`
- **Response:** 204
- **Validation:** seq ≤ last
- **Errors:** 403 (plus common errors)

### EP-MSG-05 · DELETE `/messages/:id`
- **Authentication:** user
- **Authorization:** sender
- **Parameters:** id
- **Body:** —
- **Response:** 204
- **Validation:** BR-MSG-05
- **Errors:** 403, 404 (plus common errors)

## Safety

### EP-SAFE-01 · POST `/reports`
- **Authentication:** user
- **Authorization:** must be able to see target
- **Parameters:** —
- **Body:** `{targetType,targetId,reason,detail?}`
- **Response:** 201 {reportId}
- **Validation:** BR-SAFE-03,04
- **Errors:** 404; 409 ALREADY_REPORTED; 429 (plus common errors)

### EP-SAFE-02 · PUT `/blocks/:userId`
- **Authentication:** user
- **Authorization:** not self
- **Parameters:** userId
- **Body:** —
- **Response:** 204
- **Validation:** BR-SAFE-01,02; idempotent
- **Errors:** 404, 422 (plus common errors)

### EP-SAFE-03 · DELETE `/blocks/:userId`
- **Authentication:** user
- **Authorization:** own block
- **Parameters:** userId
- **Body:** —
- **Response:** 204 (nothing is restored)
- **Validation:** —
- **Errors:** 404 (plus common errors)

### EP-SAFE-04 · GET `/blocks`
- **Authentication:** user
- **Authorization:** own
- **Parameters:** cursor
- **Body:** —
- **Response:** 200 Page<{userId,displayName,avatarUrl}>
- **Validation:** —
- **Errors:** 401 (plus common errors)

## Media

### EP-MEDIA-01 · POST `/media/uploads`
- **Authentication:** user
- **Authorization:** member (BR-AUTH-05)
- **Parameters:** —
- **Body:** `{kind,purpose,mime,bytes,durationMs?}`
- **Response:** 201 {mediaId,upload:{method:"signed-put",url,headers} or {method:"tus",endpoint,headers},expiresAt}
- **Validation:** BR-MEDIA-01,02,04
- **Errors:** 403; 413 TOO_LARGE; 415; 429 DAILY_LIMIT (plus common errors)

### EP-MEDIA-02 · POST `/media/:id/complete`
- **Authentication:** user
- **Authorization:** owner
- **Parameters:** id
- **Body:** —
- **Response:** 202 {status:"PROCESSING"}
- **Validation:** object exists, size matches; idempotent
- **Errors:** 403; 409 UPLOAD_MISSING (plus common errors)

### EP-MEDIA-03 · GET `/media/:id`
- **Authentication:** user
- **Authorization:** owner
- **Parameters:** id
- **Body:** —
- **Response:** 200 {status,previewUrl?,failureCode?}
- **Validation:** —
- **Errors:** 403, 404 (plus common errors)

### EP-MEDIA-04 · DELETE `/media/:id`
- **Authentication:** user
- **Authorization:** owner; not attached to published post
- **Parameters:** id
- **Body:** —
- **Response:** 204
- **Validation:** —
- **Errors:** 403; 409 ATTACHED (plus common errors)

### EP-MEDIA-05 · POST `/webhooks/video`
- **Authentication:** provider signature
- **Authorization:** signature/secret verified
- **Parameters:** —
- **Body:** `provider payload`
- **Response:** 200
- **Validation:** authenticity check; state is re-read from provider API; idempotent
- **Errors:** 401 (plus common errors)

## Moments

### EP-MOM-01 · POST `/posts`
- **Authentication:** user
- **Authorization:** member; eligible for activity (BR-MOM-01)
- **Parameters:** header Idempotency-Key
- **Body:** `{activityId,type,caption?,mediaIds[],visibility,peopleConsent?,tagUserIds?,commentsEnabled?,inMemory?}`
- **Response:** 201 Post {status}
- **Validation:** BR-MOM-02..05,13,14; BR-MEM-02,03
- **Errors:** 403 NOT_ELIGIBLE; 409 CONTRIBUTIONS_CLOSED, LIMIT_REACHED; 422 CONSENT_REQUIRED (plus common errors)

### EP-MOM-02 · GET `/posts/:id`
- **Authentication:** optional
- **Authorization:** visibility rule
- **Parameters:** id
- **Body:** —
- **Response:** 200 Post {author,activityCard,media[signed URLs],counts,viewer:{liked,canComment,isOwner},effectiveVisibility(owner only)}
- **Validation:** BR-MOM-07,08
- **Errors:** 404 (never 403, to hide existence) (plus common errors)

### EP-MOM-03 · PATCH `/posts/:id`
- **Authentication:** user
- **Authorization:** author
- **Parameters:** id
- **Body:** `{caption?,visibility?,peopleConsent?,commentsEnabled?,inMemory?}`
- **Response:** 200 Post
- **Validation:** BR-MOM-05,15; rescreen caption
- **Errors:** 403, 404, 422 (plus common errors)

### EP-MOM-04 · DELETE `/posts/:id`
- **Authentication:** user
- **Authorization:** author
- **Parameters:** id
- **Body:** —
- **Response:** 204
- **Validation:** BR-MEDIA-06
- **Errors:** 403, 404 (plus common errors)

### EP-MOM-05 · GET `/moments/feed`
- **Authentication:** optional (following needs user)
- **Authorization:** visibility rule
- **Parameters:** scope(all|following),type?,lat?,lng?,radiusKm?,cursor,limit
- **Body:** —
- **Response:** 200 Page<Post>
- **Validation:** limit ≤20
- **Errors:** 401, 422 (plus common errors)

### EP-MOM-06 · GET `/moments/videos`
- **Authentication:** optional
- **Authorization:** visibility rule
- **Parameters:** scope,startPostId?,cursor,limit
- **Body:** —
- **Response:** 200 Page<Post {playback:{hlsUrl,posterUrl,expiresAt}}>
- **Validation:** limit ≤10
- **Errors:** 401, 422 (plus common errors)

### EP-MOM-07 · GET `/posts/:id/playback`
- **Authentication:** optional
- **Authorization:** visibility rule
- **Parameters:** id
- **Body:** —
- **Response:** 200 {hlsUrl,posterUrl,expiresAt} (refresh expired URLs)
- **Validation:** token TTL ≤1 h
- **Errors:** 404 (plus common errors)

### EP-MOM-08 · PUT `/posts/:id/like`
- **Authentication:** user
- **Authorization:** member; can view
- **Parameters:** id
- **Body:** —
- **Response:** 200 {liked:true,likeCount}
- **Validation:** idempotent
- **Errors:** 403, 404, 429 (plus common errors)

### EP-MOM-09 · DELETE `/posts/:id/like`
- **Authentication:** user
- **Authorization:** member
- **Parameters:** id
- **Body:** —
- **Response:** 200 {liked:false,likeCount}
- **Validation:** idempotent
- **Errors:** 404 (plus common errors)

### EP-MOM-10 · GET `/posts/:id/comments`
- **Authentication:** optional
- **Authorization:** can view post
- **Parameters:** cursor,parentId?
- **Body:** —
- **Response:** 200 Page<Comment>
- **Validation:** blocks and moderation applied
- **Errors:** 404 (plus common errors)

### EP-MOM-11 · POST `/posts/:id/comments`
- **Authentication:** user
- **Authorization:** member; can view; comments on
- **Parameters:** id
- **Body:** `{body,parentId?}`
- **Response:** 201 Comment
- **Validation:** BR-MOM-11,14; screened
- **Errors:** 403 COMMENTS_OFF; 404; 422; 429 (plus common errors)

### EP-MOM-12 · DELETE `/comments/:id`
- **Authentication:** user
- **Authorization:** comment author or post owner
- **Parameters:** id
- **Body:** —
- **Response:** 204
- **Validation:** —
- **Errors:** 403, 404 (plus common errors)

### EP-MOM-13 · GET `/me/tags`
- **Authentication:** user
- **Authorization:** own
- **Parameters:** status,cursor
- **Body:** —
- **Response:** 200 Page<{post,taggedBy,status}>
- **Validation:** —
- **Errors:** 401 (plus common errors)

### EP-MOM-14 · PUT `/posts/:id/tags/me`
- **Authentication:** user
- **Authorization:** tagged user
- **Parameters:** id
- **Body:** `{status:APPROVED|DECLINED}`
- **Response:** 200
- **Validation:** BR-MOM-13; may change later
- **Errors:** 404 (plus common errors)

### EP-MOM-15 · POST `/posts/:id/tags`
- **Authentication:** user
- **Authorization:** post author
- **Parameters:** id
- **Body:** `{userId}`
- **Response:** 201
- **Validation:** co-participant; allowTags; no block
- **Errors:** 403 TAG_NOT_ALLOWED; 409 (plus common errors)

## Social graph

### EP-SOC-01 · PUT `/users/:id/follow`
- **Authentication:** user
- **Authorization:** member to member; no block
- **Parameters:** id
- **Body:** —
- **Response:** 200 {state:ACTIVE|PENDING}
- **Validation:** BR-MOM-12; idempotent
- **Errors:** 403, 404, 422 SELF, 429 (plus common errors)

### EP-SOC-02 · DELETE `/users/:id/follow`
- **Authentication:** user
- **Authorization:** own
- **Parameters:** id
- **Body:** —
- **Response:** 204
- **Validation:** also cancels a pending request
- **Errors:** 404 (plus common errors)

### EP-SOC-03 · GET `/me/follow-requests`
- **Authentication:** user
- **Authorization:** own
- **Parameters:** cursor
- **Body:** —
- **Response:** 200 Page<UserCard>
- **Validation:** —
- **Errors:** 401 (plus common errors)

### EP-SOC-04 · POST `/me/follow-requests/:userId`
- **Authentication:** user
- **Authorization:** own
- **Parameters:** userId
- **Body:** `{decision:approve|decline}`
- **Response:** 204
- **Validation:** —
- **Errors:** 404 (plus common errors)

### EP-SOC-05 · GET `/me/connections`
- **Authentication:** user
- **Authorization:** own
- **Parameters:** kind(followers|following),cursor
- **Body:** —
- **Response:** 200 Page<UserCard>
- **Validation:** BR-MOM-12
- **Errors:** 422 (plus common errors)

### EP-SOC-06 · DELETE `/me/followers/:userId`
- **Authentication:** user
- **Authorization:** own
- **Parameters:** userId
- **Body:** —
- **Response:** 204
- **Validation:** —
- **Errors:** 404 (plus common errors)

## Memories

### EP-MEM-01 · GET `/activities/:id/memory`
- **Authentication:** optional
- **Authorization:** at least one visible post, or eligible contributor
- **Parameters:** id,cursor
- **Body:** —
- **Response:** 200 {activityCard,visibilityCap?,contributionsOpen,canContribute,posts:Page<Post>}
- **Validation:** BR-MEM-04
- **Errors:** 404 (plus common errors)

### EP-MEM-02 · PATCH `/activities/:id/memory`
- **Authentication:** user
- **Authorization:** host
- **Parameters:** id
- **Body:** `{visibilityCap?,contributionsClosed?,coverPostId?}`
- **Response:** 200 Memory
- **Validation:** BR-MOM-06, BR-MEM-02
- **Errors:** 403, 422 (plus common errors)

### EP-MEM-03 · DELETE `/activities/:id/memory/posts/:postId`
- **Authentication:** user
- **Authorization:** host
- **Parameters:** id,postId
- **Body:** —
- **Response:** 204 (sets inMemory=false)
- **Validation:** BR-MOM-15
- **Errors:** 403, 404 (plus common errors)

## Moderation (staff)

### EP-ADM-01 · GET `/admin/cases`
- **Authentication:** user
- **Authorization:** MODERATOR or ADMIN
- **Parameters:** status,priority,type,cursor
- **Body:** —
- **Response:** 200 Page<Case>
- **Validation:** —
- **Errors:** 403 (plus common errors)

### EP-ADM-02 · GET `/admin/cases/:id`
- **Authentication:** user
- **Authorization:** staff; private-data reads audited
- **Parameters:** id
- **Body:** —
- **Response:** 200 {case,reports[],targetSnapshot,history[]}
- **Validation:** —
- **Errors:** 403, 404 (plus common errors)

### EP-ADM-03 · POST `/admin/cases/:id/actions`
- **Authentication:** user
- **Authorization:** staff; BAN requires ADMIN
- **Parameters:** id
- **Body:** `{action:dismiss|restore|remove_content|remove_activity|warn|suspend|ban,reason,days?}`
- **Response:** 201 Action
- **Validation:** BR-SAFE-05,06; reason required
- **Errors:** 403; 409 CASE_CLOSED; 422 (plus common errors)

### EP-ADM-04 · PATCH `/admin/categories/:id`
- **Authentication:** user
- **Authorization:** staff
- **Parameters:** id
- **Body:** `{status,mergeIntoId?,name?}`
- **Response:** 200 Category
- **Validation:** BR-ACT-10
- **Errors:** 403, 404 (plus common errors)

### EP-ADM-05 · GET `/admin/audit`
- **Authentication:** user
- **Authorization:** ADMIN
- **Parameters:** actorId?,cursor
- **Body:** —
- **Response:** 200 Page<Action>
- **Validation:** —
- **Errors:** 403 (plus common errors)

## System

### EP-SYS-01 · GET `/health`
- **Authentication:** none
- **Authorization:** —
- **Parameters:** —
- **Body:** —
- **Response:** 200 {status,db,version}
- **Validation:** no secrets
- **Errors:** 503 (plus common errors)

### EP-SYS-02 · GET `/share/activities/:id`
- **Authentication:** none
- **Authorization:** public activities only
- **Parameters:** id
- **Body:** —
- **Response:** 200 HTML with Open Graph tags, redirects to web app
- **Validation:** no exact data
- **Errors:** 404 (plus common errors)

### EP-SYS-03 · GET `/share/posts/:id`
- **Authentication:** none
- **Authorization:** effectively PUBLIC only
- **Parameters:** id
- **Body:** —
- **Response:** 200 HTML with Open Graph tags
- **Validation:** BR-MOM-10
- **Errors:** 404 (plus common errors)
